<?php

namespace Tests\Feature;

use App\Enums\AssetCategory;
use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AssetManagementTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->admin()->create();
    }

    public function test_staff_cannot_access_asset_management(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('assets.index'))
            ->assertForbidden();
    }

    public function test_admin_can_list_and_filter_assets(): void
    {
        Asset::factory()->create(['name' => 'Lenovo ThinkPad', 'category' => AssetCategory::Laptop]);
        Asset::factory()->create(['name' => 'LG Monitor', 'category' => AssetCategory::Monitor]);

        $this->actingAs($this->admin)
            ->get(route('assets.index', ['category' => 'laptop']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('assets/index')
                ->has('assets.data', 1)
                ->where('assets.data.0.name', 'Lenovo ThinkPad')
            );
    }

    public function test_admin_can_create_asset_with_generated_tag(): void
    {
        $response = $this->actingAs($this->admin)->post(route('assets.store'), [
            'name' => 'Dell Latitude 5450',
            'category' => 'laptop',
            'status' => 'available',
            'purchase_cost' => 17900000,
        ]);

        $asset = Asset::sole();

        $response->assertRedirect(route('assets.show', $asset));
        $this->assertSame(Asset::formatTag($asset->id), $asset->asset_tag);
        $this->assertSame(AssetStatus::Available, $asset->status);
    }

    public function test_asset_cannot_be_created_as_assigned_from_the_form(): void
    {
        $this->actingAs($this->admin)
            ->post(route('assets.store'), [
                'name' => 'Laptop',
                'category' => 'laptop',
                'status' => 'assigned',
            ])
            ->assertSessionHasErrors('status');
    }

    public function test_admin_can_hand_over_an_available_asset(): void
    {
        $asset = Asset::factory()->create();
        $employee = User::factory()->create();

        $this->actingAs($this->admin)
            ->post(route('assets.assign', $asset), ['user_id' => $employee->id, 'notes' => 'Laptop kerja'])
            ->assertRedirect(route('assets.show', $asset));

        $asset->refresh();
        $this->assertSame(AssetStatus::Assigned, $asset->status);
        $this->assertSame($employee->id, $asset->assigned_to);
        $this->assertDatabaseHas('asset_assignments', [
            'asset_id' => $asset->id,
            'user_id' => $employee->id,
            'assigned_by' => $this->admin->id,
            'returned_at' => null,
        ]);
    }

    public function test_asset_already_in_use_cannot_be_handed_over_again(): void
    {
        $asset = Asset::factory()->create();
        $first = User::factory()->create();
        $second = User::factory()->create();

        $this->actingAs($this->admin)->post(route('assets.assign', $asset), ['user_id' => $first->id]);

        $this->actingAs($this->admin)
            ->post(route('assets.assign', $asset), ['user_id' => $second->id])
            ->assertSessionHasErrors('user_id');

        $this->assertSame($first->id, $asset->refresh()->assigned_to);
        $this->assertDatabaseCount('asset_assignments', 1);
    }

    public function test_returned_asset_becomes_available_or_goes_to_maintenance(): void
    {
        $asset = Asset::factory()->create();
        $employee = User::factory()->create();
        $this->actingAs($this->admin)->post(route('assets.assign', $asset), ['user_id' => $employee->id]);

        $this->actingAs($this->admin)
            ->post(route('assets.return', $asset), ['return_notes' => 'Layar retak', 'needs_maintenance' => true])
            ->assertRedirect(route('assets.show', $asset));

        $asset->refresh();
        $this->assertSame(AssetStatus::Maintenance, $asset->status);
        $this->assertNull($asset->assigned_to);
        $this->assertNotNull($asset->assignments()->first()->returned_at);
    }

    public function test_assets_in_use_cannot_be_deleted(): void
    {
        $asset = Asset::factory()->create();
        $this->actingAs($this->admin)->post(route('assets.assign', $asset), ['user_id' => User::factory()->create()->id]);

        $this->actingAs($this->admin)
            ->delete(route('assets.destroy', $asset))
            ->assertSessionHasErrors('asset');

        $this->assertModelExists($asset);
    }

    public function test_staff_sees_assets_they_hold(): void
    {
        $employee = User::factory()->create();
        $asset = Asset::factory()->create();
        Asset::factory()->create();
        $this->actingAs($this->admin)->post(route('assets.assign', $asset), ['user_id' => $employee->id]);

        $this->actingAs($employee)
            ->get(route('my-assets'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('my-assets')
                ->has('assets', 1)
                ->where('assets.0.id', $asset->id)
            );
    }
}

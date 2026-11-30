<?php

namespace Tests\Feature;

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_sees_inventory_and_helpdesk_statistics(): void
    {
        $admin = User::factory()->admin()->create();
        Asset::factory()->count(3)->create();
        Asset::factory()->status(AssetStatus::Maintenance)->create();
        Ticket::factory()->count(2)->create();

        $this->actingAs($admin)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('isAdmin', true)
                ->where('stats.total_assets', 4)
                ->where('stats.assets_available', 3)
                ->where('stats.assets_maintenance', 1)
                ->where('stats.tickets_open', 2)
                ->has('recentTickets', 2)
            );
    }

    public function test_staff_only_sees_their_own_numbers(): void
    {
        $staff = User::factory()->create();
        Ticket::factory()->create(['requester_id' => $staff->id]);
        Ticket::factory()->count(3)->create();

        $this->actingAs($staff)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('isAdmin', false)
                ->where('stats.my_active_tickets', 1)
                ->has('recentTickets', 1)
            );
    }
}

<?php

namespace Tests\Feature;

use App\Enums\TicketStatus;
use App\Models\Asset;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HelpdeskTest extends TestCase
{
    use RefreshDatabase;

    public function test_employee_can_open_a_ticket(): void
    {
        $employee = User::factory()->create();

        $response = $this->actingAs($employee)->post(route('tickets.store'), [
            'title' => 'Laptop tidak bisa menyala',
            'description' => 'Mati total sejak pagi.',
            'category' => 'hardware',
            'priority' => 'high',
        ]);

        $ticket = Ticket::sole();
        $response->assertRedirect(route('tickets.show', $ticket));
        $this->assertSame(Ticket::formatCode($ticket->id), $ticket->code);
        $this->assertSame(TicketStatus::Open, $ticket->status);
        $this->assertSame($employee->id, $ticket->requester_id);
    }

    public function test_employee_cannot_link_an_asset_they_do_not_hold(): void
    {
        $employee = User::factory()->create();
        $someoneElsesAsset = Asset::factory()->create();

        $this->actingAs($employee)
            ->post(route('tickets.store'), [
                'title' => 'Masalah',
                'description' => 'Detail',
                'category' => 'hardware',
                'priority' => 'low',
                'asset_id' => $someoneElsesAsset->id,
            ])
            ->assertSessionHasErrors('asset_id');
    }

    public function test_employees_only_see_their_own_tickets(): void
    {
        $employee = User::factory()->create();
        $own = Ticket::factory()->create(['requester_id' => $employee->id]);
        $other = Ticket::factory()->create();

        $this->actingAs($employee)
            ->get(route('tickets.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('tickets/index')
                ->has('tickets.data', 1)
                ->where('tickets.data.0.id', $own->id)
            );

        $this->actingAs($employee)->get(route('tickets.show', $other))->assertForbidden();
    }

    public function test_employee_cannot_change_ticket_status(): void
    {
        $employee = User::factory()->create();
        $ticket = Ticket::factory()->create(['requester_id' => $employee->id]);

        $this->actingAs($employee)
            ->patch(route('tickets.update', $ticket), ['status' => 'closed', 'priority' => 'low'])
            ->assertForbidden();
    }

    public function test_technician_picking_up_a_ticket_becomes_the_assignee(): void
    {
        $technician = User::factory()->admin()->create();
        $ticket = Ticket::factory()->create();

        $this->actingAs($technician)
            ->patch(route('tickets.update', $ticket), ['status' => 'in_progress', 'priority' => 'high'])
            ->assertRedirect(route('tickets.show', $ticket));

        $ticket->refresh();
        $this->assertSame(TicketStatus::InProgress, $ticket->status);
        $this->assertSame($technician->id, $ticket->assignee_id);
        $this->assertNull($ticket->resolved_at);
    }

    public function test_resolving_a_ticket_records_resolution_time_and_reopening_clears_it(): void
    {
        $technician = User::factory()->admin()->create();
        $ticket = Ticket::factory()->create();

        $this->actingAs($technician)->patch(route('tickets.update', $ticket), [
            'status' => 'resolved', 'priority' => 'medium', 'assignee_id' => $technician->id,
        ]);
        $this->assertNotNull($ticket->refresh()->resolved_at);

        $this->actingAs($technician)->patch(route('tickets.update', $ticket), [
            'status' => 'open', 'priority' => 'medium', 'assignee_id' => $technician->id,
        ]);
        $this->assertNull($ticket->refresh()->resolved_at);
    }

    public function test_requester_and_it_team_can_comment(): void
    {
        $employee = User::factory()->create();
        $technician = User::factory()->admin()->create();
        $ticket = Ticket::factory()->create(['requester_id' => $employee->id]);

        $this->actingAs($employee)->post(route('tickets.comments.store', $ticket), ['body' => 'Masih error.'])->assertRedirect();
        $this->actingAs($technician)->post(route('tickets.comments.store', $ticket), ['body' => 'Kami cek ya.'])->assertRedirect();

        $this->actingAs(User::factory()->create())
            ->post(route('tickets.comments.store', $ticket), ['body' => 'Ikut komentar'])
            ->assertForbidden();

        $this->assertSame(2, $ticket->comments()->count());
    }
}

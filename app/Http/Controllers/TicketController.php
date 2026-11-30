<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Enums\TicketCategory;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Http\Requests\TicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Asset;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TicketController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(TicketStatus::class)],
            'priority' => ['nullable', Rule::enum(TicketPriority::class)],
        ]);

        $tickets = Ticket::query()
            ->visibleTo($request->user())
            ->with(['requester', 'assignee'])
            ->when($filters['search'] ?? null, fn ($q, $term) => $q->where(
                fn ($q) => $q->where('title', 'like', "%{$term}%")->orWhere('code', 'like', "%{$term}%"),
            ))
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($filters['priority'] ?? null, fn ($q, $priority) => $q->where('priority', $priority))
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Ticket $ticket) => TicketResource::make($ticket)->resolve());

        return Inertia::render('tickets/index', [
            'tickets' => $tickets,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? '',
                'priority' => $filters['priority'] ?? '',
            ],
            'statusOptions' => TicketStatus::options(),
            'priorityOptions' => TicketPriority::options(),
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();

        $assets = Asset::query()
            ->when(! $user->isAdmin(), fn ($q) => $q->where('assigned_to', $user->id))
            ->orderBy('asset_tag')
            ->get(['id', 'asset_tag', 'name']);

        return Inertia::render('tickets/create', [
            'categoryOptions' => TicketCategory::options(),
            'priorityOptions' => TicketPriority::options(),
            'assetOptions' => $assets->map(fn (Asset $a) => ['value' => (string) $a->id, 'label' => "{$a->asset_tag} - {$a->name}"]),
        ]);
    }

    public function store(TicketRequest $request): RedirectResponse
    {
        $ticket = Ticket::create([
            ...$request->validated(),
            'requester_id' => $request->user()->id,
            'status' => TicketStatus::Open,
        ]);

        return $this->redirectWithToast(route('tickets.show', $ticket), "Tiket {$ticket->code} berhasil dibuat. Tim IT akan segera menindaklanjuti.");
    }

    public function show(Request $request, Ticket $ticket): Response
    {
        Gate::authorize('view', $ticket);

        $ticket->load(['requester.department', 'assignee', 'asset', 'comments.user']);
        $canManage = $request->user()->can('update', $ticket);

        return Inertia::render('tickets/show', [
            'ticket' => TicketResource::make($ticket)->resolve(),
            'comments' => $ticket->comments->map(fn (TicketComment $c) => [
                'id' => $c->id,
                'body' => $c->body,
                'author' => $c->user->name,
                'is_staff' => $c->user->isAdmin(),
                'created_at' => $c->created_at->toIso8601String(),
            ]),
            'canManage' => $canManage,
            'statusOptions' => TicketStatus::options(),
            'priorityOptions' => TicketPriority::options(),
            'technicianOptions' => $canManage
                ? User::query()->where('role', Role::Admin)->orderBy('name')->get(['id', 'name'])
                    ->map(fn (User $u) => ['value' => (string) $u->id, 'label' => $u->name])
                : [],
        ]);
    }

    /** IT team updates the workflow fields of a ticket. */
    public function update(Request $request, Ticket $ticket): RedirectResponse
    {
        Gate::authorize('update', $ticket);

        $data = $request->validate([
            'status' => ['required', Rule::enum(TicketStatus::class)],
            'priority' => ['required', Rule::enum(TicketPriority::class)],
            'assignee_id' => ['nullable', Rule::exists('users', 'id')->where('role', Role::Admin->value)],
        ]);

        // Picking up an unassigned ticket automatically assigns it to the current technician.
        if ($data['status'] === TicketStatus::InProgress->value && empty($data['assignee_id'])) {
            $data['assignee_id'] = $request->user()->id;
        }

        $ticket->update($data);

        return $this->redirectWithToast(route('tickets.show', $ticket), "Tiket {$ticket->code} diperbarui.");
    }

    public function comment(Request $request, Ticket $ticket): RedirectResponse
    {
        Gate::authorize('comment', $ticket);

        $data = $request->validate([
            'body' => ['required', 'string', 'max:3000'],
        ]);

        $ticket->comments()->create([
            'user_id' => $request->user()->id,
            'body' => $data['body'],
        ]);

        return $this->redirectWithToast(route('tickets.show', $ticket), 'Komentar terkirim.');
    }
}

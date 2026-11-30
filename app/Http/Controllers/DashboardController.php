<?php

namespace App\Http\Controllers;

use App\Enums\AssetCategory;
use App\Enums\AssetStatus;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Http\Resources\AssetResource;
use App\Http\Resources\TicketResource;
use App\Models\Asset;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $recentTickets = Ticket::query()
            ->visibleTo($user)
            ->with(['requester', 'assignee'])
            ->latest()
            ->limit(5)
            ->get();

        if (! $user->isAdmin()) {
            return Inertia::render('dashboard', [
                'isAdmin' => false,
                'stats' => [
                    'my_assets' => $user->assets()->count(),
                    'my_active_tickets' => $user->requestedTickets()->active()->count(),
                    'my_resolved_tickets' => $user->requestedTickets()->whereIn('status', [TicketStatus::Resolved, TicketStatus::Closed])->count(),
                ],
                'recentTickets' => TicketResource::collection($recentTickets)->resolve(),
            ]);
        }

        $assetCounts = Asset::query()->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status');
        $categoryCounts = Asset::query()->selectRaw('category, count(*) as total')->groupBy('category')->pluck('total', 'category');
        $priorityCounts = Ticket::query()->active()->selectRaw('priority, count(*) as total')->groupBy('priority')->pluck('total', 'priority');

        $resolvedThisMonth = Ticket::query()
            ->whereNotNull('resolved_at')
            ->where('resolved_at', '>=', now()->startOfMonth())
            ->get(['created_at', 'resolved_at']);

        $avgResolutionHours = $resolvedThisMonth->isEmpty()
            ? null
            : round($resolvedThisMonth->avg(fn (Ticket $t) => $t->created_at->diffInMinutes($t->resolved_at)) / 60, 1);

        $warrantyExpiring = Asset::query()
            ->whereNotNull('warranty_until')
            ->whereBetween('warranty_until', [now()->startOfDay(), now()->addDays(60)])
            ->where('status', '!=', AssetStatus::Retired)
            ->orderBy('warranty_until')
            ->limit(5)
            ->get();

        return Inertia::render('dashboard', [
            'isAdmin' => true,
            'stats' => [
                'total_assets' => (int) $assetCounts->sum(),
                'assets_assigned' => (int) ($assetCounts[AssetStatus::Assigned->value] ?? 0),
                'assets_available' => (int) ($assetCounts[AssetStatus::Available->value] ?? 0),
                'assets_maintenance' => (int) ($assetCounts[AssetStatus::Maintenance->value] ?? 0),
                'tickets_open' => Ticket::query()->where('status', TicketStatus::Open)->count(),
                'tickets_in_progress' => Ticket::query()->where('status', TicketStatus::InProgress)->count(),
                'tickets_resolved_this_month' => $resolvedThisMonth->count(),
                'avg_resolution_hours' => $avgResolutionHours,
            ],
            'assetsByCategory' => collect(AssetCategory::cases())
                ->map(fn (AssetCategory $c) => ['label' => $c->label(), 'total' => (int) ($categoryCounts[$c->value] ?? 0)])
                ->filter(fn (array $row) => $row['total'] > 0)
                ->values(),
            'activeTicketsByPriority' => collect(TicketPriority::cases())
                ->map(fn (TicketPriority $p) => ['value' => $p->value, 'label' => $p->label(), 'total' => (int) ($priorityCounts[$p->value] ?? 0)]),
            'warrantyExpiring' => AssetResource::collection($warrantyExpiring)->resolve(),
            'recentTickets' => TicketResource::collection($recentTickets)->resolve(),
        ]);
    }
}

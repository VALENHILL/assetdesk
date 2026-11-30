<?php

namespace App\Http\Controllers;

use App\Enums\AssetCategory;
use App\Enums\AssetStatus;
use App\Enums\Role;
use App\Http\Requests\AssetRequest;
use App\Http\Resources\AssetResource;
use App\Http\Resources\TicketResource;
use App\Models\Asset;
use App\Models\AssetAssignment;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssetController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::enum(AssetStatus::class)],
            'category' => ['nullable', Rule::enum(AssetCategory::class)],
        ]);

        $assets = Asset::query()
            ->with('holder')
            ->search($filters['search'] ?? null)
            ->when($filters['status'] ?? null, fn ($q, $status) => $q->where('status', $status))
            ->when($filters['category'] ?? null, fn ($q, $category) => $q->where('category', $category))
            ->orderBy('asset_tag')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Asset $asset) => AssetResource::make($asset)->resolve());

        return Inertia::render('assets/index', [
            'assets' => $assets,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? '',
                'category' => $filters['category'] ?? '',
            ],
            'statusOptions' => AssetStatus::options(),
            'categoryOptions' => AssetCategory::options(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('assets/form', $this->formOptions());
    }

    public function store(AssetRequest $request): RedirectResponse
    {
        $asset = Asset::create($request->validated());

        return $this->redirectWithToast(
            route('assets.show', $asset),
            "Aset {$asset->refresh()->asset_tag} berhasil ditambahkan.",
        );
    }

    public function show(Asset $asset): Response
    {
        $asset->load(['holder.department', 'assignments.user', 'assignments.assignedBy']);

        return Inertia::render('assets/show', [
            'asset' => AssetResource::make($asset)->resolve(),
            'assignments' => $asset->assignments->map(fn (AssetAssignment $a) => [
                'id' => $a->id,
                'user' => $a->user->name,
                'assigned_by' => $a->assignedBy?->name,
                'assigned_at' => $a->assigned_at->toIso8601String(),
                'returned_at' => $a->returned_at?->toIso8601String(),
                'notes' => $a->notes,
                'return_notes' => $a->return_notes,
            ]),
            'tickets' => TicketResource::collection($asset->tickets()->with('requester')->latest()->limit(10)->get())->resolve(),
            'employees' => User::query()
                ->where('role', Role::Staff)
                ->orderBy('name')
                ->get(['id', 'name', 'position'])
                ->map(fn (User $u) => ['value' => (string) $u->id, 'label' => $u->position ? "{$u->name} ({$u->position})" : $u->name]),
        ]);
    }

    public function edit(Asset $asset): Response
    {
        return Inertia::render('assets/form', [
            'asset' => AssetResource::make($asset)->resolve(),
            ...$this->formOptions(),
        ]);
    }

    public function update(AssetRequest $request, Asset $asset): RedirectResponse
    {
        $data = $request->validated();

        // Status of an asset that is currently handed over is controlled by the return flow.
        if ($asset->status === AssetStatus::Assigned) {
            unset($data['status']);
        }

        $asset->update($data);

        return $this->redirectWithToast(route('assets.show', $asset), 'Data aset diperbarui.');
    }

    public function destroy(Asset $asset): RedirectResponse
    {
        if ($asset->status === AssetStatus::Assigned) {
            return back()->withErrors(['asset' => 'Aset yang sedang dipakai tidak bisa dihapus. Kembalikan dulu asetnya.']);
        }

        $asset->delete();

        return $this->redirectWithToast(route('assets.index'), "Aset {$asset->asset_tag} dihapus.");
    }

    /**
     * @return array<string, mixed>
     */
    private function formOptions(): array
    {
        return [
            'categoryOptions' => AssetCategory::options(),
            'statusOptions' => array_values(array_filter(
                AssetStatus::options(),
                fn (array $o) => $o['value'] !== AssetStatus::Assigned->value,
            )),
        ];
    }
}

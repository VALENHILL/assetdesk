<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'integer', 'exists:departments,id'],
        ]);

        $employees = User::query()
            ->with('department')
            ->withCount(['assets', 'requestedTickets as active_tickets_count' => fn ($q) => $q->active()])
            ->when($filters['search'] ?? null, fn ($q, $term) => $q->where(
                fn ($q) => $q->where('name', 'like', "%{$term}%")->orWhere('email', 'like', "%{$term}%"),
            ))
            ->when($filters['department'] ?? null, fn ($q, $id) => $q->where('department_id', $id))
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'position' => $u->position,
                'department' => $u->department?->name,
                'role' => $u->role->toOption(),
                'assets_count' => $u->assets_count,
                'active_tickets_count' => $u->active_tickets_count,
            ]);

        return Inertia::render('employees/index', [
            'employees' => $employees,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'department' => isset($filters['department']) ? (string) $filters['department'] : '',
            ],
            'departmentOptions' => Department::query()->orderBy('name')->get()
                ->map(fn (Department $d) => ['value' => (string) $d->id, 'label' => $d->name]),
        ]);
    }
}

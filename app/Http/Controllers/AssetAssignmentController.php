<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\Asset;
use App\Models\User;
use App\Services\AssetAssignmentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AssetAssignmentController extends Controller
{
    public function __construct(private readonly AssetAssignmentService $service) {}

    /** Hand an asset over to an employee. */
    public function store(Request $request, Asset $asset): RedirectResponse
    {
        $data = $request->validate([
            'user_id' => ['required', Rule::exists('users', 'id')->where('role', Role::Staff->value)],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $employee = User::findOrFail($data['user_id']);

        $this->service->assign($asset, $employee, $request->user(), $data['notes'] ?? null);

        return $this->redirectWithToast(route('assets.show', $asset), "Aset diserahkan ke {$employee->name}.");
    }

    /** Take an asset back from its current holder. */
    public function destroy(Request $request, Asset $asset): RedirectResponse
    {
        $data = $request->validate([
            'return_notes' => ['nullable', 'string', 'max:1000'],
            'needs_maintenance' => ['boolean'],
        ]);

        $this->service->returnAsset($asset, $data['return_notes'] ?? null, $request->boolean('needs_maintenance'));

        return $this->redirectWithToast(route('assets.show', $asset), 'Aset telah dikembalikan.');
    }
}

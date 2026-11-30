<?php

namespace App\Http\Controllers;

use App\Http\Resources\AssetResource;
use App\Models\AssetAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MyAssetController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $assets = $user->assets()->with('currentAssignment')->orderBy('asset_tag')->get();

        return Inertia::render('my-assets', [
            'assets' => $assets->map(fn ($asset) => [
                ...AssetResource::make($asset)->resolve(),
                'assigned_at' => $asset->currentAssignment?->assigned_at->toIso8601String(),
            ]),
            'history' => AssetAssignment::query()
                ->where('user_id', $user->id)
                ->whereNotNull('returned_at')
                ->with('asset')
                ->latest('returned_at')
                ->limit(10)
                ->get()
                ->map(fn (AssetAssignment $a) => [
                    'id' => $a->id,
                    'asset' => "{$a->asset->asset_tag} - {$a->asset->name}",
                    'assigned_at' => $a->assigned_at->toIso8601String(),
                    'returned_at' => $a->returned_at?->toIso8601String(),
                ]),
        ]);
    }
}

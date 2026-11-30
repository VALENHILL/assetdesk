<?php

namespace App\Services;

use App\Enums\AssetStatus;
use App\Models\Asset;
use App\Models\AssetAssignment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Handles asset hand-over (serah terima) and return.
 *
 * Every change of custody is written to asset_assignments so the full history
 * of who held an asset, when, and who approved it is always auditable.
 */
class AssetAssignmentService
{
    public function assign(Asset $asset, User $employee, User $assignedBy, ?string $notes = null): AssetAssignment
    {
        return DB::transaction(function () use ($asset, $employee, $assignedBy, $notes) {
            $asset = Asset::query()->lockForUpdate()->findOrFail($asset->id);

            if (! $asset->isAvailable()) {
                throw ValidationException::withMessages([
                    'user_id' => "Aset {$asset->asset_tag} tidak tersedia (status: {$asset->status->label()}).",
                ]);
            }

            $assignment = $asset->assignments()->create([
                'user_id' => $employee->id,
                'assigned_by' => $assignedBy->id,
                'assigned_at' => now(),
                'notes' => $notes,
            ]);

            $asset->forceFill([
                'status' => AssetStatus::Assigned,
                'assigned_to' => $employee->id,
            ])->save();

            return $assignment;
        });
    }

    public function returnAsset(Asset $asset, ?string $notes = null, bool $needsMaintenance = false): void
    {
        DB::transaction(function () use ($asset, $notes, $needsMaintenance) {
            $asset = Asset::query()->lockForUpdate()->findOrFail($asset->id);

            if ($asset->status !== AssetStatus::Assigned) {
                throw ValidationException::withMessages([
                    'return' => "Aset {$asset->asset_tag} sedang tidak dipinjamkan.",
                ]);
            }

            $asset->assignments()
                ->whereNull('returned_at')
                ->update([
                    'returned_at' => now(),
                    'return_notes' => $notes,
                ]);

            $asset->forceFill([
                'status' => $needsMaintenance ? AssetStatus::Maintenance : AssetStatus::Available,
                'assigned_to' => null,
            ])->save();
        });
    }
}

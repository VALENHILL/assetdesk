<?php

namespace App\Enums;

enum AssetStatus: string
{
    use HasOptions;

    case Available = 'available';
    case Assigned = 'assigned';
    case Maintenance = 'maintenance';
    case Retired = 'retired';

    public function label(): string
    {
        return match ($this) {
            self::Available => 'Tersedia',
            self::Assigned => 'Dipakai',
            self::Maintenance => 'Perbaikan',
            self::Retired => 'Pensiun',
        };
    }
}

<?php

namespace App\Enums;

enum AssetCategory: string
{
    use HasOptions;

    case Laptop = 'laptop';
    case Desktop = 'desktop';
    case Monitor = 'monitor';
    case Network = 'network';
    case Printer = 'printer';
    case Phone = 'phone';
    case License = 'license';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Laptop => 'Laptop',
            self::Desktop => 'PC Desktop',
            self::Monitor => 'Monitor',
            self::Network => 'Perangkat Jaringan',
            self::Printer => 'Printer',
            self::Phone => 'Ponsel',
            self::License => 'Lisensi Software',
            self::Other => 'Lainnya',
        };
    }
}

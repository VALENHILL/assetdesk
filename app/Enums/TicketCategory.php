<?php

namespace App\Enums;

enum TicketCategory: string
{
    use HasOptions;

    case Hardware = 'hardware';
    case Software = 'software';
    case Network = 'network';
    case Account = 'account';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Hardware => 'Hardware',
            self::Software => 'Software',
            self::Network => 'Jaringan / Internet',
            self::Account => 'Akun & Akses',
            self::Other => 'Lainnya',
        };
    }
}

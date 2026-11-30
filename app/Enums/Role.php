<?php

namespace App\Enums;

enum Role: string
{
    use HasOptions;

    case Admin = 'admin';
    case Staff = 'staff';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'IT Admin',
            self::Staff => 'Karyawan',
        };
    }
}

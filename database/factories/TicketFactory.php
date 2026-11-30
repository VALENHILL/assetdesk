<?php

namespace Database\Factories;

use App\Enums\TicketCategory;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * @var list<array{0: TicketCategory, 1: string, 2: string}>
     */
    public const SAMPLES = [
        [TicketCategory::Hardware, 'Laptop tidak bisa menyala', 'Laptop mati total setelah dicas semalaman. Lampu indikator tidak menyala.'],
        [TicketCategory::Hardware, 'Keyboard beberapa tombol tidak berfungsi', 'Tombol E, R dan T tidak merespon sejak kemarin.'],
        [TicketCategory::Network, 'Wi-Fi lantai 3 sering putus', 'Koneksi Wi-Fi di area marketing putus setiap 10-15 menit.'],
        [TicketCategory::Network, 'Tidak bisa akses VPN dari rumah', 'Muncul error "authentication failed" saat connect VPN.'],
        [TicketCategory::Software, 'Minta instalasi aplikasi desain', 'Butuh instalasi aplikasi desain untuk materi promosi bulan depan.'],
        [TicketCategory::Software, 'Excel selalu not responding', 'Excel hang setiap membuka file laporan bulanan berukuran besar.'],
        [TicketCategory::Account, 'Reset password email', 'Lupa password email kantor setelah cuti panjang.'],
        [TicketCategory::Account, 'Akses folder bersama Finance', 'Mohon diberikan akses baca ke folder bersama Finance untuk audit.'],
        [TicketCategory::Hardware, 'Printer macet di ruang meeting', 'Kertas sering tersangkut di printer ruang meeting lantai 2.'],
        [TicketCategory::Other, 'Pengadaan monitor tambahan', 'Mohon tambahan satu monitor untuk kebutuhan analisis data.'],
    ];

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        [$category, $title, $description] = fake()->randomElement(self::SAMPLES);

        return [
            'title' => $title,
            'description' => $description,
            'category' => $category,
            'priority' => fake()->randomElement(TicketPriority::cases()),
            'status' => TicketStatus::Open,
            'requester_id' => User::factory(),
        ];
    }

    public function status(TicketStatus $status): static
    {
        return $this->state(fn (array $attributes) => ['status' => $status]);
    }
}

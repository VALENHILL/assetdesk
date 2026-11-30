<?php

namespace Database\Seeders;

use App\Enums\AssetStatus;
use App\Enums\Role;
use App\Enums\TicketStatus;
use App\Models\Asset;
use App\Models\Department;
use App\Models\Ticket;
use App\Models\User;
use App\Services\AssetAssignmentService;
use Database\Factories\AssetFactory;
use Illuminate\Database\Seeder;

/**
 * Seeds a realistic demo company: departments, an IT team, employees,
 * an asset inventory with hand-over history and a helpdesk backlog.
 *
 * Demo accounts (password: "password"):
 *  - admin@assetdesk.test  -> IT Manager (admin)
 *  - staff@assetdesk.test  -> employee (staff)
 */
class DatabaseSeeder extends Seeder
{
    public function run(AssetAssignmentService $assignments): void
    {
        $departments = collect(['IT', 'Finance', 'HR', 'Marketing', 'Operasional', 'Sales'])
            ->mapWithKeys(fn (string $name) => [$name => Department::create(['name' => $name])]);

        $manager = User::factory()->create([
            'name' => 'Admin IT Manager',
            'email' => 'admin@assetdesk.test',
            'role' => Role::Admin,
            'position' => 'IT Manager',
            'department_id' => $departments['IT']->id,
        ]);

        $support = User::factory()->create([
            'name' => 'Rizky Pratama',
            'email' => 'support@assetdesk.test',
            'role' => Role::Admin,
            'position' => 'IT Support',
            'department_id' => $departments['IT']->id,
        ]);

        $demoStaff = User::factory()->create([
            'name' => 'Dewi Lestari',
            'email' => 'staff@assetdesk.test',
            'position' => 'Staff Marketing',
            'department_id' => $departments['Marketing']->id,
        ]);

        $employees = collect([$demoStaff]);
        foreach ($departments->except('IT') as $department) {
            $employees = $employees->merge(
                User::factory()->count(3)->create(['department_id' => $department->id]),
            );
        }

        // Inventory: walk through the catalogue a few times so every category is represented.
        $assets = collect();
        foreach (range(1, 3) as $round) {
            foreach (AssetFactory::CATALOGUE as [$category, $brand, $model]) {
                $assets->push(Asset::factory()->create([
                    'name' => "{$brand} {$model}",
                    'category' => $category,
                    'brand' => $brand,
                    'model' => $model,
                ]));
            }
        }

        // A couple of assets with warranty about to expire, to light up the dashboard.
        $assets->take(2)->each(fn (Asset $a, int $i) => $a->update(['warranty_until' => now()->addDays(20 + $i * 15)]));

        // Hand over roughly half of the inventory, with some historical returns.
        $toAssign = $assets->shuffle()->take(20);
        foreach ($toAssign->values() as $i => $asset) {
            $employee = $i === 0 ? $demoStaff : $employees->random();

            if ($i % 4 === 0) {
                // Previous holder returned it before the current hand-over.
                $previous = $assignments->assign($asset, $employees->random(), $manager, 'Serah terima awal');
                $assignments->returnAsset($asset, 'Dikembalikan dalam kondisi baik');
                $previous->update([
                    'assigned_at' => now()->subMonths(8),
                    'returned_at' => now()->subMonths(3),
                ]);
            }

            $assignments->assign($asset->refresh(), $employee, $i % 2 ? $support : $manager, 'Untuk keperluan kerja harian');
            $asset->assignments()->whereNull('returned_at')->update(['assigned_at' => now()->subDays(rand(5, 80))]);
        }

        $assets->diff($toAssign)->take(3)->each->update(['status' => AssetStatus::Maintenance]);
        $assets->diff($toAssign)->slice(3)->take(2)->each->update(['status' => AssetStatus::Retired]);

        // Helpdesk backlog across all statuses.
        $statuses = [
            TicketStatus::Open, TicketStatus::Open, TicketStatus::Open, TicketStatus::Open,
            TicketStatus::InProgress, TicketStatus::InProgress, TicketStatus::InProgress,
            TicketStatus::Resolved, TicketStatus::Resolved, TicketStatus::Resolved, TicketStatus::Resolved,
            TicketStatus::Resolved, TicketStatus::Closed, TicketStatus::Closed,
        ];

        foreach ($statuses as $i => $status) {
            $requester = $i < 3 ? $demoStaff : $employees->random();
            $createdAt = now()->subHours(rand(4, 24 * 20));

            $ticket = Ticket::factory()->create([
                'requester_id' => $requester->id,
                'asset_id' => $requester->assets()->inRandomOrder()->value('id'),
                'status' => TicketStatus::Open,
            ]);

            $ticket->forceFill(['created_at' => $createdAt, 'updated_at' => $createdAt])->saveQuietly();

            $ticket->comments()->create([
                'user_id' => $requester->id,
                'body' => 'Mohon dibantu secepatnya ya, terima kasih.',
            ]);

            if ($status !== TicketStatus::Open) {
                $technician = $i % 2 ? $support : $manager;
                $ticket->update(['status' => $status, 'assignee_id' => $technician->id]);
                $ticket->comments()->create([
                    'user_id' => $technician->id,
                    'body' => $status === TicketStatus::InProgress
                        ? 'Sedang kami cek, mohon ditunggu.'
                        : 'Masalah sudah ditangani. Silakan dicoba kembali.',
                ]);

                if (! $status->isActive()) {
                    $resolvedAt = $createdAt->addHours(rand(1, 30));
                    $ticket->forceFill(['resolved_at' => $resolvedAt->isFuture() ? now() : $resolvedAt])->saveQuietly();
                }
            }
        }
    }
}

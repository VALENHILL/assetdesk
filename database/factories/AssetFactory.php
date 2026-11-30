<?php

namespace Database\Factories;

use App\Enums\AssetCategory;
use App\Enums\AssetStatus;
use App\Models\Asset;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Asset>
 */
class AssetFactory extends Factory
{
    /**
     * Realistic catalogue used for demo data: [category, brand, model, base price].
     *
     * @var list<array{0: AssetCategory, 1: string, 2: string, 3: int}>
     */
    public const CATALOGUE = [
        [AssetCategory::Laptop, 'Lenovo', 'ThinkPad E14 Gen 6', 14_500_000],
        [AssetCategory::Laptop, 'Dell', 'Latitude 5450', 17_900_000],
        [AssetCategory::Laptop, 'Apple', 'MacBook Air M3 13"', 18_999_000],
        [AssetCategory::Laptop, 'ASUS', 'ExpertBook B1', 11_200_000],
        [AssetCategory::Desktop, 'HP', 'ProDesk 400 G9', 12_300_000],
        [AssetCategory::Monitor, 'LG', '24MP400 24"', 1_850_000],
        [AssetCategory::Monitor, 'Dell', 'P2423H 24"', 3_100_000],
        [AssetCategory::Network, 'MikroTik', 'RB4011iGS+', 3_400_000],
        [AssetCategory::Network, 'Ubiquiti', 'UniFi U6 Lite', 2_100_000],
        [AssetCategory::Printer, 'Epson', 'L6270', 4_200_000],
        [AssetCategory::Phone, 'Samsung', 'Galaxy A55', 5_999_000],
        [AssetCategory::License, 'Microsoft', '365 Business Standard', 2_300_000],
    ];

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        [$category, $brand, $model, $price] = fake()->randomElement(self::CATALOGUE);
        $purchased = fake()->dateTimeBetween('-3 years', '-1 month');

        return [
            'name' => "{$brand} {$model}",
            'category' => $category,
            'brand' => $brand,
            'model' => $model,
            'serial_number' => $category === AssetCategory::License ? null : strtoupper(fake()->bothify('??#####??#')),
            'status' => AssetStatus::Available,
            'purchase_date' => $purchased,
            'purchase_cost' => $price,
            'warranty_until' => (clone $purchased)->modify('+'.fake()->randomElement([1, 2, 3]).' years'),
            'location' => fake()->randomElement(['Kantor Pusat - Lt. 2', 'Kantor Pusat - Lt. 3', 'Ruang Server', 'Gudang IT', 'Cabang Surabaya']),
            'notes' => null,
        ];
    }

    public function status(AssetStatus $status): static
    {
        return $this->state(fn (array $attributes) => ['status' => $status]);
    }
}

<?php

namespace App\Http\Requests;

use App\Enums\AssetCategory;
use App\Enums\AssetStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        // "Assigned" is only set through the hand-over flow, never by editing the form.
        $editableStatuses = [AssetStatus::Available, AssetStatus::Maintenance, AssetStatus::Retired];

        return [
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', Rule::enum(AssetCategory::class)],
            'brand' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'serial_number' => ['nullable', 'string', 'max:100'],
            'status' => [
                Rule::requiredIf(fn () => $this->route('asset') === null),
                Rule::enum(AssetStatus::class)->only($editableStatuses),
            ],
            'purchase_date' => ['nullable', 'date', 'before_or_equal:today'],
            'purchase_cost' => ['nullable', 'numeric', 'min:0', 'max:9999999999999'],
            'warranty_until' => array_filter([
                'nullable',
                'date',
                $this->filled('purchase_date') ? 'after_or_equal:purchase_date' : null,
            ]),
            'location' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'nama aset',
            'category' => 'kategori',
            'serial_number' => 'nomor seri',
            'purchase_date' => 'tanggal pembelian',
            'purchase_cost' => 'harga pembelian',
            'warranty_until' => 'garansi sampai',
            'location' => 'lokasi',
        ];
    }
}

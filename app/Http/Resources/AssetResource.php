<?php

namespace App\Http\Resources;

use App\Models\Asset;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Asset
 */
class AssetResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'asset_tag' => $this->asset_tag,
            'name' => $this->name,
            'category' => $this->category->toOption(),
            'status' => $this->status->toOption(),
            'brand' => $this->brand,
            'model' => $this->model,
            'serial_number' => $this->serial_number,
            'purchase_date' => $this->purchase_date?->toDateString(),
            'purchase_cost' => $this->purchase_cost,
            'warranty_until' => $this->warranty_until?->toDateString(),
            'location' => $this->location,
            'notes' => $this->notes,
            'holder' => $this->whenLoaded('holder', fn () => $this->holder ? UserSummaryResource::make($this->holder)->resolve() : null),
        ];
    }
}

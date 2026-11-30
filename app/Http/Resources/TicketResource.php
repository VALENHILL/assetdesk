<?php

namespace App\Http\Resources;

use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Ticket
 */
class TicketResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category->toOption(),
            'priority' => $this->priority->toOption(),
            'status' => $this->status->toOption(),
            'created_at' => $this->created_at?->toIso8601String(),
            'resolved_at' => $this->resolved_at?->toIso8601String(),
            'requester' => $this->whenLoaded('requester', fn () => UserSummaryResource::make($this->requester)->resolve()),
            'assignee' => $this->whenLoaded('assignee', fn () => $this->assignee ? UserSummaryResource::make($this->assignee)->resolve() : null),
            'asset' => $this->whenLoaded('asset', fn () => $this->asset ? [
                'id' => $this->asset->id,
                'asset_tag' => $this->asset->asset_tag,
                'name' => $this->asset->name,
            ] : null),
        ];
    }
}

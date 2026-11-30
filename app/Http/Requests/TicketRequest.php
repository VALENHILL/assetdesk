<?php

namespace App\Http\Requests;

use App\Enums\TicketCategory;
use App\Enums\TicketPriority;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $user = $this->user();

        return [
            'title' => ['required', 'string', 'max:150'],
            'description' => ['required', 'string', 'max:5000'],
            'category' => ['required', Rule::enum(TicketCategory::class)],
            'priority' => ['required', Rule::enum(TicketPriority::class)],
            // Employees may only link assets they currently hold; IT admins may link any asset.
            'asset_id' => [
                'nullable',
                Rule::exists('assets', 'id')->where(function ($query) use ($user) {
                    if (! $user->isAdmin()) {
                        $query->where('assigned_to', $user->id);
                    }
                }),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'judul',
            'description' => 'deskripsi',
            'category' => 'kategori',
            'priority' => 'prioritas',
            'asset_id' => 'aset',
        ];
    }
}

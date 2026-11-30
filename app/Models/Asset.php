<?php

namespace App\Models;

use App\Enums\AssetCategory;
use App\Enums\AssetStatus;
use Database\Factories\AssetFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $asset_tag
 * @property string $name
 * @property AssetCategory $category
 * @property AssetStatus $status
 * @property int|null $assigned_to
 * @property Carbon|null $warranty_until
 */
class Asset extends Model
{
    /** @use HasFactory<AssetFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'category',
        'brand',
        'model',
        'serial_number',
        'status',
        'purchase_date',
        'purchase_cost',
        'warranty_until',
        'location',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => AssetCategory::class,
            'status' => AssetStatus::class,
            'purchase_date' => 'date',
            'warranty_until' => 'date',
            'purchase_cost' => 'decimal:2',
        ];
    }

    protected static function booted(): void
    {
        // Asset tags are generated from the primary key so they are always unique
        // and sequential, e.g. AST-00042.
        static::created(function (Asset $asset) {
            if ($asset->asset_tag === null) {
                $asset->asset_tag = self::formatTag($asset->id);
                $asset->saveQuietly();
            }
        });
    }

    public static function formatTag(int $id): string
    {
        return 'AST-'.str_pad((string) $id, 5, '0', STR_PAD_LEFT);
    }

    public function isAvailable(): bool
    {
        return $this->status === AssetStatus::Available;
    }

    /** @return BelongsTo<User, $this> */
    public function holder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /** @return HasMany<AssetAssignment, $this> */
    public function assignments(): HasMany
    {
        return $this->hasMany(AssetAssignment::class)->latest('assigned_at');
    }

    /** @return HasOne<AssetAssignment, $this> */
    public function currentAssignment(): HasOne
    {
        return $this->hasOne(AssetAssignment::class)->whereNull('returned_at')->latest('assigned_at');
    }

    /** @return HasMany<Ticket, $this> */
    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }

    /**
     * @param  Builder<Asset>  $query
     */
    public function scopeSearch(Builder $query, ?string $term): void
    {
        if (blank($term)) {
            return;
        }

        $query->where(function (Builder $q) use ($term) {
            $q->where('name', 'like', "%{$term}%")
                ->orWhere('asset_tag', 'like', "%{$term}%")
                ->orWhere('serial_number', 'like', "%{$term}%")
                ->orWhere('brand', 'like', "%{$term}%")
                ->orWhere('model', 'like', "%{$term}%");
        });
    }
}

<?php

namespace App\Models;

use App\Enums\TicketCategory;
use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use Database\Factories\TicketFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string|null $code
 * @property string $title
 * @property TicketCategory $category
 * @property TicketPriority $priority
 * @property TicketStatus $status
 * @property int $requester_id
 * @property int|null $assignee_id
 * @property Carbon|null $resolved_at
 */
class Ticket extends Model
{
    /** @use HasFactory<TicketFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'description',
        'category',
        'priority',
        'status',
        'requester_id',
        'assignee_id',
        'asset_id',
        'resolved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => TicketCategory::class,
            'priority' => TicketPriority::class,
            'status' => TicketStatus::class,
            'resolved_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::created(function (Ticket $ticket) {
            if ($ticket->code === null) {
                $ticket->code = self::formatCode($ticket->id);
                $ticket->saveQuietly();
            }
        });

        // Keep resolved_at in sync with the status so SLA reporting stays accurate.
        static::saving(function (Ticket $ticket) {
            if (! $ticket->isDirty('status')) {
                return;
            }

            if ($ticket->status->isActive()) {
                $ticket->resolved_at = null;
            } elseif ($ticket->resolved_at === null) {
                $ticket->resolved_at = now();
            }
        });
    }

    public static function formatCode(int $id): string
    {
        return 'TKT-'.str_pad((string) $id, 5, '0', STR_PAD_LEFT);
    }

    /** @return BelongsTo<User, $this> */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    /** @return BelongsTo<User, $this> */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    /** @return BelongsTo<Asset, $this> */
    public function asset(): BelongsTo
    {
        return $this->belongsTo(Asset::class);
    }

    /** @return HasMany<TicketComment, $this> */
    public function comments(): HasMany
    {
        return $this->hasMany(TicketComment::class)->oldest();
    }

    /**
     * @param  Builder<Ticket>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->whereIn('status', [TicketStatus::Open, TicketStatus::InProgress]);
    }

    /**
     * Restrict the query to tickets the given user is allowed to see.
     *
     * @param  Builder<Ticket>  $query
     */
    public function scopeVisibleTo(Builder $query, User $user): void
    {
        if (! $user->isAdmin()) {
            $query->where('requester_id', $user->id);
        }
    }
}

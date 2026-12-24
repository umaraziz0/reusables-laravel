<?php

declare(strict_types=1);

namespace App\Models;

use App\Database\Expressions\UserSearchVector;
use App\Observers\UserObserver;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Laravel\Sanctum\HasApiTokens;
use Override;
use Spatie\Permission\Traits\HasRoles;

#[ObservedBy(UserObserver::class)]
#[Fillable([
    'name',
    'email',
    'country_code',
    'phone_number',
    'password',
])]
#[Hidden([
    'password',
    'two_factor_secret',
    'two_factor_recovery_codes',
    'remember_token',
])]
class User extends Authenticatable implements MustVerifyEmail, PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, HasRoles, Notifiable, PasskeyAuthenticatable, SoftDeletes, TwoFactorAuthenticatable;

    // --- Cache --- //

    final public const string CACHE_TAG_ITEM = 'users:item';

    final public const string CACHE_TAG_LIST = 'users:list';

    /**
     * The attributes that are safe to be cached.
     *
     * @var list<string>
     */
    final public const array CACHE_ATTRIBUTES = [
        'uuid',
        'name',
        'email',
        'country_code',
        'phone_number',
        'created_at',
        'updated_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    #[Override]
    protected function casts(): array
    {
        return [
            'password' => 'hashed',

            'email_verified_at'       => 'datetime',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    // --- Query Scopes --- //

    /**
     * @param  Builder<static>  $query
     */
    protected function scopeFilterByKeyword(Builder $query, ?string $keyword): void
    {
        if (blank($keyword)) {
            return;
        }

        $driver = DB::connection($query->getModel()->getConnectionName())->getDriverName();

        // Escape special characters (e.g "100%" becomes "100\%" to prevent incorrect results)
        $pattern = '%' . addcslashes($keyword, '%_\\') . '%';

        if ($driver === 'pgsql') {
            $query->whereRaw(UserSearchVector::ILIKE_COMPARISON, [$pattern]);

            return;
        }

        // SQLite has no default LIKE escape character, so the backslashes above must be declared
        $likeComparison = $driver === 'sqlite' ? "LIKE ? ESCAPE '\\'" : 'LIKE ?';

        $combinedPhone = match ($driver) {
            'sqlite' => "COALESCE(country_code, '') || COALESCE(phone_number, '')",
            default  => "CONCAT(COALESCE(country_code, ''), COALESCE(phone_number, ''))",
        };

        $query->where(function (Builder $query) use ($pattern, $likeComparison, $combinedPhone): void {
            $query->whereRaw("name {$likeComparison}", [$pattern])
                ->orWhereRaw("email {$likeComparison}", [$pattern])
                ->orWhereRaw("phone_number {$likeComparison}", [$pattern])
                ->orWhereRaw("{$combinedPhone} {$likeComparison}", [$pattern]);
        });
    }

    /**
     * Get the cache key for a user by UUID.
     */
    public static function getCacheKeyForUuid(string $uuid): string
    {
        return self::CACHE_TAG_ITEM . ':uuid:' . $uuid;
    }

    // --- Relationships --- //

    // --- Methods --- //
}

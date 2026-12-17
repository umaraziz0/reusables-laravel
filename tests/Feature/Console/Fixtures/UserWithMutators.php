<?php

declare(strict_types=1);

namespace Tests\Feature\Console\Fixtures;

use DateTimeInterface;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

#[Table(name: 'users')]
class UserWithMutators extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at'       => 'datetime',
            'two_factor_confirmed_at' => 'datetime',
        ];
    }

    /**
     * @return Attribute<never, DateTimeInterface|string|null>
     */
    protected function emailVerifiedAt(): Attribute
    {
        return Attribute::set(fn (DateTimeInterface|string|null $value): DateTimeInterface|string|null => $value);
    }

    /**
     * @return Attribute<int, DateTimeInterface|string|null>
     */
    protected function twoFactorConfirmedAt(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value): int => (int) strtotime((string) $value),
            set: fn (DateTimeInterface|string|null $value): DateTimeInterface|string|null => $value,
        );
    }
}

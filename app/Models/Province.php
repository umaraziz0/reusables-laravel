<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravolt\Indonesia\Models\Province as LaravoltProvince;
use Override;

/**
 * PHPStan can't see the columns, because the package's own migrations create them.
 *
 * @property string $code
 * @property string $name
 */
class Province extends LaravoltProvince
{
    /**
     * Get the cities for the province.
     *
     * @return HasMany<City, $this>
     */
    #[Override]
    public function cities(): HasMany
    {
        return $this->hasMany(City::class, 'province_code', 'code');
    }
}

<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Laravolt\Indonesia\Models\City as LaravoltCity;
use Override;

/**
 * PHPStan can't see the columns, because the package's own migrations create them.
 *
 * @property string $code
 * @property string $province_code
 * @property string $name
 */
class City extends LaravoltCity
{
    /**
     * Get the province that the city belongs to.
     *
     * @return BelongsTo<Province, $this>
     */
    #[Override]
    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class, 'province_code', 'code');
    }
}

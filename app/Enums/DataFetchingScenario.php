<?php

declare(strict_types=1);

namespace App\Enums;

use App\Traits\BaseEnum;

/**
 * The server response the data fetching component preview asks for, so the
 * page can show each query state.
 */
enum DataFetchingScenario: string
{
    use BaseEnum;

    case SUCCESS = 'success';
    case EMPTY   = 'empty';
    case INVALID = 'invalid';
    case ERROR   = 'error';
}

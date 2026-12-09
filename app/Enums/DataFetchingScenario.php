<?php

declare(strict_types=1);

namespace App\Enums;

use App\Traits\BaseEnum;

/**
 * The outcome the data fetching preview's users widget asks for, so the page
 * can show each loading state: a page of users, no users, or a failure that
 * the widget rescues.
 */
enum DataFetchingScenario: string
{
    use BaseEnum;

    case SUCCESS = 'success';
    case EMPTY   = 'empty';
    case ERROR   = 'error';
}

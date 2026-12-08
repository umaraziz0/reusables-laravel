<?php

declare(strict_types=1);

namespace App\Enums;

use App\Traits\BaseEnum;

/**
 * The outcome the data mutation component preview asks the server to simulate,
 * so the page can show each submission state.
 */
enum DataMutationScenario: string
{
    use BaseEnum;

    case SUCCESS = 'success';
    case ERROR   = 'error';
}

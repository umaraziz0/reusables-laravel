<?php

declare(strict_types=1);

use App\Console\IdeHelper\KeepCastTypes;

/*
 * Only the options that differ from the package defaults. See
 * vendor/barryvdh/laravel-ide-helper/config/ide-helper.php for the rest.
 */
return [
    'model_hooks' => [
        KeepCastTypes::class,
    ],
];

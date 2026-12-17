<?php

declare(strict_types=1);

namespace App\Console\IdeHelper;

use Barryvdh\LaravelIdeHelper\Console\ModelsCommand;
use Barryvdh\LaravelIdeHelper\Contracts\ModelHookInterface;
use Illuminate\Database\Eloquent\Model;
use ReflectionProperty;

/**
 * Keeps the type of the cast for an attribute that only has a mutator. IDE Helper documents it with
 * the type that the mutator accepts, which isn't what reading the attribute returns.
 */
class KeepCastTypes implements ModelHookInterface
{
    public function run(ModelsCommand $command, Model $model): void
    {
        $castsWithoutAccessor = array_filter(
            $model->getCasts(),
            static fn (string $attribute): bool => ! $model->hasAnyGetMutator($attribute),
            ARRAY_FILTER_USE_KEY,
        );

        // An accessor decides what its attribute returns, so leave those casts out of the copy that
        // IDE Helper reads. Without setIncrementing(), getCasts() adds the primary key back.
        $modelWithoutAccessorCasts = (clone $model)->setIncrementing(false);
        new ReflectionProperty($model, 'casts')->setValue($modelWithoutAccessorCasts, $castsWithoutAccessor);

        $command->castPropertiesType($modelWithoutAccessorCasts);
    }
}

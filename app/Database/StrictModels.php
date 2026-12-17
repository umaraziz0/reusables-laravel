<?php

declare(strict_types=1);

namespace App\Database;

use App\Actions\Logging\WriteLog;
use Illuminate\Database\Eloquent\Model;

/**
 * Models are strict everywhere: lazy loading a relation of a model from a list, reading a column
 * the query didn't select, and filling a field that isn't fillable are all caught. Tests and local
 * development throw, so the mistake is fixed before deploy. In production a lazy load or an
 * unfillable field only logs a warning, since the relation still loads and the field is ignored. A
 * missing column always throws: reading it as null could save a wrong value.
 */
class StrictModels
{
    public static function configure(bool $logInsteadOfThrowing): void
    {
        Model::shouldBeStrict();

        if (! $logInsteadOfThrowing) {
            Model::handleLazyLoadingViolationUsing(null);
            Model::handleDiscardedAttributeViolationUsing(null);

            return;
        }

        Model::handleLazyLoadingViolationUsing(function (Model $model, string $relation): void {
            self::warn('Lazy Loading', 'a relation was loaded without eager loading', $model, [$relation]);
        });

        Model::handleDiscardedAttributeViolationUsing(function (Model $model, array $keys): void {
            self::warn('Discarded Attribute', 'fields that are not fillable were ignored', $model, $keys);
        });
    }

    /**
     * Names only the model and its keys, never their values, which can be personal data.
     *
     * @param  array<int, string>  $keys
     */
    private static function warn(string $action, string $message, Model $model, array $keys): void
    {
        resolve(WriteLog::class)->handle(
            level: 'warning',
            module: 'Database',
            action: $action,
            message: $message,
            context: ['model' => $model::class, 'keys' => $keys],
        );
    }
}

<?php

declare(strict_types=1);

use App\Database\StrictModels;
use App\Models\User;
use Illuminate\Database\Eloquent\MassAssignmentException;
use Illuminate\Database\Eloquent\MissingAttributeException;
use Illuminate\Database\LazyLoadingViolationException;
use Illuminate\Support\Facades\Log;

afterEach(function (): void {
    StrictModels::configure(logInsteadOfThrowing: false);
});

/**
 * A User as Laravel hydrates one row of a list, whose relations it refuses to lazy load. Built by
 * hand, since automatic eager loading would load the relation for a real list instead.
 */
function userThatPreventsLazyLoading(): User
{
    $user                      = new User()->newFromBuilder(User::factory()->createOne()->getAttributes());
    $user->preventsLazyLoading = true;

    return $user;
}

test('outside production a strict-mode violation throws', function (Closure $violate, string $exception): void {
    expect($violate)->toThrow($exception);
})->with([
    'lazy loading'        => [fn (): mixed => userThatPreventsLazyLoading()->tokens, LazyLoadingViolationException::class],
    'missing attribute'   => [fn (): mixed => User::factory()->createOne()->newQuery()->select('id')->first()?->email, MissingAttributeException::class],
    'discarded attribute' => [fn (): User => new User()->fill(['is_superadmin' => true]), MassAssignmentException::class],
]);

test('in production a lazy load or an unfillable field is logged and the request goes on', function (Closure $violate, string $action, string $key): void {
    StrictModels::configure(logInsteadOfThrowing: true);

    Log::shouldReceive('log')->once()->withArgs(fn (string $level, string $message, array $context): bool => $level === 'warning'
        && str_starts_with($message, "Database - {$action} - ")
        && $context['model'] === User::class
        && $context['keys'] === [$key]);

    $violate();
})->with([
    'lazy loading'        => [fn (): mixed => expect(userThatPreventsLazyLoading()->tokens)->toBeEmpty(), 'Lazy Loading', 'tokens'],
    'discarded attribute' => [fn (): mixed => expect(new User()->fill(['is_superadmin' => true])->getAttributes())->not->toHaveKey('is_superadmin'), 'Discarded Attribute', 'is_superadmin'],
]);

test('in production reading a column the query did not select still throws', function (): void {
    StrictModels::configure(logInsteadOfThrowing: true);

    expect(fn (): mixed => User::factory()->createOne()->newQuery()->select('id')->first()?->email)
        ->toThrow(MissingAttributeException::class);
});

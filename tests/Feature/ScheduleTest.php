<?php

declare(strict_types=1);

use Illuminate\Console\Scheduling\Event;
use Illuminate\Console\Scheduling\Schedule;

/**
 * @return array<string, string>
 */
function scheduledCommandExpressions(): array
{
    return collect(resolve(Schedule::class)->events())
        ->mapWithKeys(fn (Event $event): array => [
            (string) str($event->command)->after("'artisan' ") => $event->expression,
        ])
        ->all();
}

test('health check heartbeats run every minute so the schedule and queue checks can pass', function (string $command): void {
    expect(scheduledCommandExpressions())->toHaveKey($command, '* * * * *');
})->with([
    'health:check',
    'health:schedule-check-heartbeat',
    'health:queue-check-heartbeat',
]);

test('the scalpel scan runs hourly in production and staging only', function (): void {
    $scan = collect(resolve(Schedule::class)->events())
        ->first(fn (Event $event): bool => str_contains((string) $event->command, 'scalpel:scan'));
    throw_unless($scan instanceof Event, LogicException::class, 'The scalpel scan is not scheduled.');

    expect($scan->expression)->toBe('0 * * * *')
        ->and($scan->environments)->toBe(['production', 'staging'])
        ->and($scan->withoutOverlapping)->toBeTrue()
        ->and($scan->onOneServer)->toBeFalse();
});

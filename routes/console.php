<?php

declare(strict_types=1);

use App\Listeners\SendScalpelAlert;
use Illuminate\Support\Facades\Schedule;
use Spatie\Health\Commands\DispatchQueueCheckJobsCommand;
use Spatie\Health\Commands\RunHealthChecksCommand;
use Spatie\Health\Commands\ScheduleCheckHeartbeatCommand;

Schedule::command(RunHealthChecksCommand::class)->everyMinute();
Schedule::command(ScheduleCheckHeartbeatCommand::class)->everyMinute();
Schedule::command(DispatchQueueCheckJobsCommand::class)->everyMinute();
Schedule::command('horizon:snapshot')->everyFiveMinutes();
Schedule::command('activitylog:clean --force')->daily();

Schedule::command('scalpel:scan', ['--only' => SendScalpelAlert::SCANNERS, '--no-banner'])
    ->hourly()
    ->withoutOverlapping()
    ->environments(SendScalpelAlert::ENVIRONMENTS);

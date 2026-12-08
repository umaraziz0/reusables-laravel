<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Spatie\Health\Http\Controllers\HealthCheckResultsController;

Route::middleware(['auth', 'role:superadmin'])
    ->group(function (): void {
        Route::get('health', HealthCheckResultsController::class)->name('health');
    });

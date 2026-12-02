<?php

declare(strict_types=1);

use App\Http\Controllers\ComponentPreviewController;
use App\Http\Controllers\UserController;
use App\Http\Middleware\EnsureComponentPreviewsEnabled;
use Illuminate\Support\Facades\Route;

Route::middleware([EnsureComponentPreviewsEnabled::class, 'auth', 'role:superadmin'])
    ->prefix('components')
    ->group(function (): void {
        Route::get('/', [ComponentPreviewController::class, 'index'])->name('components.index');
        Route::get('alert', [ComponentPreviewController::class, 'alert'])->name('components.alert');
        Route::get('badges', [ComponentPreviewController::class, 'badges'])->name('components.badges');
        Route::get('breadcrumbs', [ComponentPreviewController::class, 'breadcrumbs'])->name('components.breadcrumbs');
        Route::get('buttons', [ComponentPreviewController::class, 'buttons'])->name('components.buttons');
        Route::get('collapsible', [ComponentPreviewController::class, 'collapsible'])->name('components.collapsible');
        Route::get('data-fetching', [ComponentPreviewController::class, 'dataFetching'])->name('components.data-fetching');
        Route::get('data-fetching/users', [UserController::class, 'index'])
            ->name('components.data-fetching.users');
        Route::get('pagination', [ComponentPreviewController::class, 'pagination'])->name('components.pagination');
        Route::get('skeleton', [ComponentPreviewController::class, 'skeleton'])->name('components.skeleton');
        Route::get('table', [ComponentPreviewController::class, 'table'])->name('components.table');

        Route::prefix('form')->group(function (): void {
            Route::get('input-field', [ComponentPreviewController::class, 'formInputField'])
                ->name('components.form.input-field');
            Route::get('input-group-field', [ComponentPreviewController::class, 'formInputGroupField'])
                ->name('components.form.input-group-field');
            Route::get('phone-number-field', [ComponentPreviewController::class, 'formPhoneNumberField'])
                ->name('components.form.phone-number-field');
            Route::get('select-field', [ComponentPreviewController::class, 'formSelectField'])
                ->name('components.form.select-field');
            Route::get('search-select-field', [ComponentPreviewController::class, 'formSearchSelectField'])
                ->name('components.form.search-select-field');
            Route::get('textarea-field', [ComponentPreviewController::class, 'formTextareaField'])
                ->name('components.form.textarea-field');
            Route::get('checkbox-field', [ComponentPreviewController::class, 'formCheckboxField'])
                ->name('components.form.checkbox-field');
            Route::get('radio-field', [ComponentPreviewController::class, 'formRadioField'])
                ->name('components.form.radio-field');
            Route::get('switch-field', [ComponentPreviewController::class, 'formSwitchField'])
                ->name('components.form.switch-field');
        });
    });

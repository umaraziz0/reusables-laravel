<?php

declare(strict_types=1);

use App\Http\Controllers\CaptchaFieldController;
use App\Http\Controllers\ComponentPreviewController;
use App\Http\Controllers\DataFetchingPreviewController;
use App\Http\Controllers\DataMutationPreviewController;
use App\Http\Controllers\NumberInputPreviewController;
use App\Http\Middleware\EnsureComponentPreviewsEnabled;
use Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests;
use Illuminate\Support\Facades\Route;

Route::middleware([EnsureComponentPreviewsEnabled::class, 'auth', 'role:superadmin'])
    ->prefix('components')
    ->group(function (): void {
        Route::get('/', [ComponentPreviewController::class, 'index'])->name('components.index');
        Route::get('accordion', [ComponentPreviewController::class, 'accordion'])->name('components.accordion');
        Route::get('alert', [ComponentPreviewController::class, 'alert'])->name('components.alert');
        Route::get('avatar', [ComponentPreviewController::class, 'avatar'])->name('components.avatar');
        Route::get('badges', [ComponentPreviewController::class, 'badges'])->name('components.badges');
        Route::get('breadcrumbs', [ComponentPreviewController::class, 'breadcrumbs'])->name('components.breadcrumbs');
        Route::get('buttons', [ComponentPreviewController::class, 'buttons'])->name('components.buttons');
        Route::get('card', [ComponentPreviewController::class, 'card'])->name('components.card');
        Route::get('collapsible', [ComponentPreviewController::class, 'collapsible'])->name('components.collapsible');
        Route::get('data-fetching', [DataFetchingPreviewController::class, 'index'])->name('components.data-fetching');
        Route::get('data-mutation', [ComponentPreviewController::class, 'dataMutation'])->name('components.data-mutation');
        Route::post('data-mutation/users', [DataMutationPreviewController::class, 'store'])
            ->middleware(HandlePrecognitiveRequests::class)
            ->name('components.data-mutation.users.store');
        Route::get('dialog', [ComponentPreviewController::class, 'dialog'])->name('components.dialog');
        Route::get('drawer', [ComponentPreviewController::class, 'drawer'])->name('components.drawer');
        Route::get('error-page', [ComponentPreviewController::class, 'errorPage'])->name('components.error-page');
        Route::get('file-input', [ComponentPreviewController::class, 'fileInput'])->name('components.file-input');
        Route::get('image', [ComponentPreviewController::class, 'image'])->name('components.image');
        Route::get('menu', [ComponentPreviewController::class, 'menu'])->name('components.menu');
        Route::get('navigation-menu', [ComponentPreviewController::class, 'navigationMenu'])->name('components.navigation-menu');
        Route::get('number-input', [ComponentPreviewController::class, 'numberInput'])->name('components.number-input');
        Route::post('number-input', [NumberInputPreviewController::class, 'store'])->name('components.number-input.store');
        Route::get('otp-input', [ComponentPreviewController::class, 'otpInput'])->name('components.otp-input');
        Route::get('pagination', [ComponentPreviewController::class, 'pagination'])->name('components.pagination');
        Route::get('password-input', [ComponentPreviewController::class, 'passwordInput'])->name('components.password-input');
        Route::get('popover', [ComponentPreviewController::class, 'popover'])->name('components.popover');
        Route::get('scorecard', [ComponentPreviewController::class, 'scorecard'])->name('components.scorecard');
        Route::get('scroll-area', [ComponentPreviewController::class, 'scrollArea'])->name('components.scroll-area');
        Route::get('segmented-control', [ComponentPreviewController::class, 'segmentedControl'])->name('components.segmented-control');
        Route::get('separator', [ComponentPreviewController::class, 'separator'])->name('components.separator');
        Route::get('site-footer', [ComponentPreviewController::class, 'siteFooter'])->name('components.site-footer');
        Route::get('site-header', [ComponentPreviewController::class, 'siteHeader'])->name('components.site-header');
        Route::get('skeleton', [ComponentPreviewController::class, 'skeleton'])->name('components.skeleton');
        Route::get('spinner', [ComponentPreviewController::class, 'spinner'])->name('components.spinner');
        Route::get('table', [ComponentPreviewController::class, 'table'])->name('components.table');
        Route::get('tabs', [ComponentPreviewController::class, 'tabs'])->name('components.tabs');
        Route::get('toast', [ComponentPreviewController::class, 'toast'])->name('components.toast');
        Route::get('tooltip', [ComponentPreviewController::class, 'tooltip'])->name('components.tooltip');

        Route::prefix('form')->group(function (): void {
            Route::get('input-field', [ComponentPreviewController::class, 'formInputField'])
                ->name('components.form.input-field');
            Route::get('input-group-field', [ComponentPreviewController::class, 'formInputGroupField'])
                ->name('components.form.input-group-field');
            Route::get('number-field', [ComponentPreviewController::class, 'formNumberField'])
                ->name('components.form.number-field');
            Route::get('password-field', [ComponentPreviewController::class, 'formPasswordField'])
                ->name('components.form.password-field');
            Route::get('phone-number-field', [ComponentPreviewController::class, 'formPhoneNumberField'])
                ->name('components.form.phone-number-field');
            Route::get('select-field', [ComponentPreviewController::class, 'formSelectField'])
                ->name('components.form.select-field');
            Route::get('search-select-field', [ComponentPreviewController::class, 'formSearchSelectField'])
                ->name('components.form.search-select-field');
            Route::get('textarea-field', [ComponentPreviewController::class, 'formTextareaField'])
                ->name('components.form.textarea-field');
            Route::get('captcha-field', [ComponentPreviewController::class, 'formCaptchaField'])
                ->name('components.form.captcha-field');
            Route::post('captcha-field', [CaptchaFieldController::class, 'store'])
                ->name('components.form.captcha-field.store');
            Route::get('checkbox-field', [ComponentPreviewController::class, 'formCheckboxField'])
                ->name('components.form.checkbox-field');
            Route::get('radio-field', [ComponentPreviewController::class, 'formRadioField'])
                ->name('components.form.radio-field');
            Route::get('switch-field', [ComponentPreviewController::class, 'formSwitchField'])
                ->name('components.form.switch-field');
            Route::get('date-picker-field', [ComponentPreviewController::class, 'formDatePickerField'])
                ->name('components.form.date-picker-field');
            Route::get('date-range-picker-field', [ComponentPreviewController::class, 'formDateRangePickerField'])
                ->name('components.form.date-range-picker-field');
            Route::get('file-field', [ComponentPreviewController::class, 'formFileField'])
                ->name('components.form.file-field');
            Route::get('file-dropzone-field', [ComponentPreviewController::class, 'formFileDropzoneField'])
                ->name('components.form.file-dropzone-field');
        });

        Route::prefix('charts')->group(function (): void {
            Route::get('bar-chart', [ComponentPreviewController::class, 'chartsBarChart'])
                ->name('components.charts.bar-chart');
            Route::get('area-chart', [ComponentPreviewController::class, 'chartsAreaChart'])
                ->name('components.charts.area-chart');
            Route::get('line-chart', [ComponentPreviewController::class, 'chartsLineChart'])
                ->name('components.charts.line-chart');
            Route::get('pie-chart', [ComponentPreviewController::class, 'chartsPieChart'])
                ->name('components.charts.pie-chart');
        });
    });

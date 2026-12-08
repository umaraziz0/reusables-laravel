<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

/**
 * Reads the ISO dates of the first open calendar grid's days in its own month.
 */
const OPEN_MONTH_DAYS_SCRIPT = <<<'JS'
    [...document.querySelectorAll('[data-slot=date-picker-content] [data-slot=calendar-grid]')[0]
        .querySelectorAll('[data-slot=calendar-day]:not([data-outside]):not([data-disabled])')]
        .map((day) => day.dataset.value)
    JS;

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('date picker field picks a day from the calendar and shows it in the input', function (): void {
    $page = visit(route('components.form.date-picker-field', absolute: false))
        ->click('#due_date ~ div [data-slot="date-picker-trigger"]')
        ->assertVisible('[data-slot="date-picker-content"]');

    $days   = $page->script(OPEN_MONTH_DAYS_SCRIPT);
    $picked = $days[9];

    $page->click("[data-slot=\"calendar-day\"][data-value=\"{$picked}\"]")
        ->assertMissing('[data-slot="date-picker-content"]')
        ->assertSee("Current value: {$picked}")
        ->assertNoJavaScriptErrors();

    expect($page->script('document.getElementById("due_date").value'))->not->toBe('');
});

test('date picker field masks typed keys to DD/MM/YYYY and commits the date', function (): void {
    visit(route('components.form.date-picker-field', absolute: false))
        ->typeSlowly('#due_date', '16')
        ->assertValue('#due_date', '16/')
        ->keys('#due_date', 'Backspace')
        ->assertValue('#due_date', '16')
        ->typeSlowly('#due_date', 'a10x2026')
        ->assertValue('#due_date', '16/10/2026')
        ->keys('#due_date', 'Enter')
        ->assertSee('Current value: 2026-10-16')
        ->assertNoJavaScriptErrors();
});

test('date range picker field picks a start and an end day', function (): void {
    $page = visit(route('components.form.date-range-picker-field', absolute: false))
        ->click('[data-slot="date-picker-trigger"] >> nth=0')
        ->assertVisible('[data-slot="date-picker-content"]');

    $days          = $page->script(OPEN_MONTH_DAYS_SCRIPT);
    [$start, $end] = [$days[4], $days[8]];

    $page->click("[data-slot=\"calendar-day\"][data-value=\"{$start}\"]")
        ->assertVisible('[data-slot="date-picker-content"]')
        ->click("[data-slot=\"calendar-day\"][data-value=\"{$end}\"]")
        ->assertMissing('[data-slot="date-picker-content"]')
        ->assertSee("Current value: {$start} → {$end}")
        ->assertNoJavaScriptErrors();
});

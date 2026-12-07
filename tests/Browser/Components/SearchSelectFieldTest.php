<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

/**
 * Counts the options drawn inside the open list's visible area.
 */
const VISIBLE_OPTIONS_SCRIPT = <<<'JS'
    (() => {
        const list = document.querySelector('[data-slot=combobox-content] .overflow-y-auto');
        const bounds = list.getBoundingClientRect();

        return [...list.querySelectorAll('[role=option]')].filter((option) => {
            const box = option.getBoundingClientRect();

            return box.bottom > bounds.top && box.top < bounds.bottom;
        }).length;
    })()
    JS;

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('search select field opens a large list at the selected item and selects a filtered match', function (): void {
    $page = visit(route('components.form.search-select-field', absolute: false))
        ->click('#item')
        ->assertVisible('[role="option"][aria-selected="true"]')
        ->assertSeeIn('[role="option"][aria-selected="true"]', 'Item 004201')
        ->assertAttribute('[role="option"][aria-selected="true"]', 'aria-setsize', '10000');

    expect($page->script('document.querySelectorAll("[role=option]").length'))->toBeLessThan(100);

    $page->type('[role="combobox"]', '000999')
        ->keys('[role="combobox"]', 'Enter')
        ->assertSeeIn('#item', 'Item 000999')
        ->assertNoJavaScriptErrors();
});

test('search select field chooses a clicked option and shows its label', function (): void {
    visit(route('components.form.search-select-field', absolute: false))
        ->click('#country')
        ->click('[role="option"]:has-text("Brazil")')
        ->assertSeeIn('#country', 'Brazil')
        ->assertSee('Current value: Brazil')
        ->assertNoJavaScriptErrors();
});

test('search select field fills the list again when reopened after a dismissed search', function (): void {
    $page = visit(route('components.form.search-select-field', absolute: false))
        ->click('#country')
        ->assertVisible('[role="option"][aria-posinset="1"]');

    $firstOpen = $page->script(VISIBLE_OPTIONS_SCRIPT);

    $page->type('[role="combobox"]', 'ra')
        ->keys('[role="combobox"]', 'Escape')
        ->assertMissing('[role="option"]')
        ->click('#country')
        ->assertVisible('[role="option"][aria-posinset="1"]');

    expect($firstOpen)->toBeGreaterThanOrEqual(8)
        ->and($page->script(VISIBLE_OPTIONS_SCRIPT))->toBe($firstOpen);

    $page->assertSeeIn('[role="option"][aria-posinset="1"]', 'Australia')
        ->assertNoJavaScriptErrors();
});

test('search select field renders only the rows near the top of a long list', function (): void {
    $page = visit(route('components.form.search-select-field', absolute: false))
        ->click('#large_item')
        ->assertSeeIn('[role="option"][aria-posinset="1"]', 'Item 000001')
        ->assertAttribute('[role="option"][aria-posinset="1"]', 'aria-setsize', '100000');

    expect($page->script('document.querySelectorAll("[role=option]").length'))->toBeLessThan(30)
        ->and($page->script(VISIBLE_OPTIONS_SCRIPT))->toBeGreaterThanOrEqual(8);

    $page->assertNoJavaScriptErrors();
});

<?php

declare(strict_types=1);

use App\Models\User;

/**
 * Builds a selector for the given option of the appearance switcher.
 */
function appearanceOptionSelector(string $label): string
{
    return "[role=\"radiogroup\"][aria-label=\"Appearance\"] [role=\"radio\"]:has-text(\"{$label}\")";
}

beforeEach(function (): void {
    $this->actingAs(User::factory()->create());
});

test('light is the default on a dark system until system is chosen', function (): void {
    $page = visit(route('appearance.edit', absolute: false))
        ->inDarkMode()
        ->assertAttribute(appearanceOptionSelector('Light'), 'aria-checked', 'true');

    expect($page->script('document.documentElement.classList.contains("dark")'))->toBeFalse();

    $page->click(appearanceOptionSelector('System'))
        ->assertAttribute(appearanceOptionSelector('System'), 'aria-checked', 'true');

    expect($page->script('document.documentElement.classList.contains("dark")'))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('choosing dark applies it and keeps it after a reload', function (): void {
    $page = visit(route('appearance.edit', absolute: false))
        ->click(appearanceOptionSelector('Dark'))
        ->assertAttribute(appearanceOptionSelector('Dark'), 'aria-checked', 'true');

    expect($page->script('document.documentElement.classList.contains("dark")'))->toBeTrue();

    $page->navigate(route('appearance.edit', absolute: false))
        ->assertAttribute(appearanceOptionSelector('Dark'), 'aria-checked', 'true');

    expect($page->script('document.documentElement.classList.contains("dark")'))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('the components header switcher shows icons only on mobile and still switches the appearance', function (): void {
    $this->actingAs(createSuperadmin());

    $page = visit(route('components.buttons', absolute: false))
        ->resize(390, 844)
        ->click('header [role="radio"]:has-text("Dark")')
        ->assertAttribute('header [role="radio"]:has-text("Dark")', 'aria-checked', 'true')
        ->wait(0.5);

    $header = $page->script(<<<'JS'
        (() => {
            const control = document.querySelector('header [role="radiogroup"][aria-label="Appearance"]');
            const indicator = control.querySelector('[data-slot="segmented-control-indicator"]').getBoundingClientRect();
            const checked = control.querySelector('[role="radio"][aria-checked="true"]').getBoundingClientRect();

            return {
                dark: document.documentElement.classList.contains('dark'),
                labelsVisuallyHidden: [...control.querySelectorAll('[role="radio"] span')].every((label) => getComputedStyle(label).position === 'absolute'),
                indicatorOnChecked: Math.abs(indicator.left - checked.left) < 1 && Math.abs(indicator.width - checked.width) < 1,
            };
        })()
        JS);

    expect($header)->toBe([
        'dark'                 => true,
        'labelsVisuallyHidden' => true,
        'indicatorOnChecked'   => true,
    ]);

    $page->assertNoJavaScriptErrors();
});

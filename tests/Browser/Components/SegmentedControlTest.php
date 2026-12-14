<?php

declare(strict_types=1);

/**
 * Builds a selector for the item with the given label inside the named segmented control.
 */
function segmentedControlItemSelector(string $controlLabel, string $itemLabel): string
{
    return "[role=\"radiogroup\"][aria-label=\"{$controlLabel}\"] [role=\"radio\"]:has-text(\"{$itemLabel}\")";
}

/**
 * Builds a selector for the item with the given label inside the preferences form.
 */
function preferencesFormItemSelector(string $itemLabel): string
{
    return "[data-test=preferences-form] [role=\"radio\"]:has-text(\"{$itemLabel}\")";
}

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('arrow keys check the next item, skip a disabled one and wrap', function (): void {
    visit(route('components.segmented-control', absolute: false))
        ->keys(segmentedControlItemSelector('Billing period', 'Monthly'), 'ArrowRight')
        ->assertAttribute(segmentedControlItemSelector('Billing period', 'Yearly'), 'aria-checked', 'true')
        ->keys(segmentedControlItemSelector('Billing period', 'Yearly'), 'ArrowRight')
        ->assertAttribute(segmentedControlItemSelector('Billing period', 'Monthly'), 'aria-checked', 'true')
        ->assertAttribute(segmentedControlItemSelector('Billing period', 'Lifetime'), 'aria-checked', 'false')
        ->assertNoJavaScriptErrors();
});

test('tab moves focus onto the checked item', function (): void {
    $page = visit(route('components.segmented-control', absolute: false))
        ->click('Show month')
        ->keys('button:has-text("Show month")', 'Tab');

    expect($page->script('document.activeElement.textContent.trim()'))->toBe('Month');

    $page->assertNoJavaScriptErrors();
});

test('a controller checks an item from outside the control and reports the reason', function (): void {
    visit(route('components.segmented-control', absolute: false))
        ->click('Show month')
        ->assertAttribute(segmentedControlItemSelector('Range', 'Month'), 'aria-checked', 'true')
        ->assertSee('Current value: month')
        ->assertSee('Last change: imperative')
        ->click(segmentedControlItemSelector('Range', 'Day'))
        ->assertSee('Current value: day')
        ->assertSee('Last change: item-press')
        ->assertNoJavaScriptErrors();
});

test('the form submits the checked values, including a control joined by its form prop, and reset restores the defaults', function (): void {
    visit(route('components.segmented-control', absolute: false))
        ->click(preferencesFormItemSelector('Dark'))
        ->click(preferencesFormItemSelector('Compact'))
        ->click('[data-test=digest-control] [role="radio"]:has-text("Daily")')
        ->click('Save')
        ->assertSee('Saved theme=dark, density=compact, digest=daily')
        ->click('Reset')
        ->assertAttribute(preferencesFormItemSelector('System'), 'aria-checked', 'true')
        ->assertAttribute(preferencesFormItemSelector('Comfortable'), 'aria-checked', 'true')
        ->assertAttribute('[data-test=digest-control] [role="radio"]:has-text("Weekly")', 'aria-checked', 'true')
        ->assertNoJavaScriptErrors();
});

test('a cancelled change keeps the current value', function (): void {
    visit(route('components.segmented-control', absolute: false))
        ->click(segmentedControlItemSelector('Subscription', 'Enterprise'))
        ->assertAttribute(segmentedControlItemSelector('Subscription', 'Team'), 'aria-checked', 'true')
        ->assertAttribute(segmentedControlItemSelector('Subscription', 'Enterprise'), 'aria-checked', 'false')
        ->assertSee('Enterprise needs a call with sales, so the plan stays on Team.')
        ->assertNoJavaScriptErrors();
});

test('arrow keys move focus in a read-only control without changing the value', function (): void {
    $page = visit(route('components.segmented-control', absolute: false))
        ->keys(segmentedControlItemSelector('Plan', 'Pro'), 'ArrowRight')
        ->assertAttribute(segmentedControlItemSelector('Plan', 'Pro'), 'aria-checked', 'true')
        ->assertAttribute(segmentedControlItemSelector('Plan', 'Team'), 'aria-checked', 'false');

    expect($page->script('document.activeElement.textContent.trim()'))->toBe('Team');

    $page->assertNoJavaScriptErrors();
});

test('arrow keys stop at the last item when loop is off', function (): void {
    visit(route('components.segmented-control', absolute: false))
        ->click(segmentedControlItemSelector('Sort', 'Popular'))
        ->keys(segmentedControlItemSelector('Sort', 'Popular'), 'ArrowRight')
        ->assertAttribute(segmentedControlItemSelector('Sort', 'Popular'), 'aria-checked', 'true')
        ->assertAttribute(segmentedControlItemSelector('Sort', 'Newest'), 'aria-checked', 'false')
        ->assertNoJavaScriptErrors();
});

test('down arrow checks the next item in a vertical control', function (): void {
    visit(route('components.segmented-control', absolute: false))
        ->keys(segmentedControlItemSelector('Vertical alignment', 'Middle'), 'ArrowDown')
        ->assertAttribute(segmentedControlItemSelector('Vertical alignment', 'Bottom'), 'aria-checked', 'true')
        ->assertNoJavaScriptErrors();
});

test('the indicator covers the checked item after it moves', function (): void {
    $page = visit(route('components.segmented-control', absolute: false))
        ->click(segmentedControlItemSelector('Range', 'Month'))
        ->wait(0.5);

    $coversCheckedItem = $page->script(<<<'JS'
        (() => {
            const control = document.querySelector('[role="radiogroup"][aria-label="Range"]');
            const item = control.querySelector('[role="radio"][aria-checked="true"]').getBoundingClientRect();
            const indicator = control.querySelector('[data-slot="segmented-control-indicator"]').getBoundingClientRect();

            return Math.abs(indicator.left - item.left) < 1
                && Math.abs(indicator.width - item.width) < 1
                && Math.abs(indicator.top - item.top) < 1
                && Math.abs(indicator.height - item.height) < 1;
        })()
        JS);

    expect($coversCheckedItem)->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

<?php

declare(strict_types=1);

/**
 * Builds a selector for the item with the given label inside the named segmented control.
 */
function segmentedControlItemSelector(string $controlLabel, string $itemLabel): string
{
    return "[role=\"radiogroup\"][aria-label=\"{$controlLabel}\"] [role=\"radio\"]:has-text(\"{$itemLabel}\")";
}

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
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

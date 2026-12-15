<?php

declare(strict_types=1);

/**
 * Builds a selector for the tab with the given label inside the named tab list.
 */
function tabsPreviewTabSelector(string $listLabel, string $tabLabel): string
{
    return "[role=\"tablist\"][aria-label=\"{$listLabel}\"] [role=\"tab\"]:has-text(\"{$tabLabel}\")";
}

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('an overflowing tab list scrolls the selected tab into view on mobile', function (): void {
    $page = visit(route('components.tabs', absolute: false))
        ->resize(390, 844)
        ->keys(tabsPreviewTabSelector('Workspace', 'Overview'), 'End')
        ->wait(0.5)
        ->assertAttribute(tabsPreviewTabSelector('Workspace', 'API keys'), 'aria-selected', 'true');

    $layout = $page->script(<<<'JS'
        (() => {
            const list = document.querySelector('[role="tablist"][aria-label="Workspace"]');
            const tab = list.querySelector('[role="tab"][aria-selected="true"]').getBoundingClientRect();
            const indicator = list.querySelector('[data-slot="tabs-indicator"]').getBoundingClientRect();
            const box = list.getBoundingClientRect();

            return {
                listScrolls: list.scrollWidth > list.clientWidth && list.scrollLeft > 0,
                tabInView: tab.left >= box.left && tab.right <= box.right + 1,
                indicatorOnTab: Math.abs(indicator.left - tab.left) < 1 && Math.abs(indicator.width - tab.width) < 1,
                pageOverflow: document.documentElement.scrollWidth - innerWidth,
            };
        })()
        JS);

    expect($layout)->toBe([
        'listScrolls'    => true,
        'tabInView'      => true,
        'indicatorOnTab' => true,
        'pageOverflow'   => 0,
    ]);

    $page->assertNoJavaScriptErrors();
});

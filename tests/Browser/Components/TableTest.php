<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('a table wider than its container scrolls sideways with the keyboard', function (): void {
    $viewport = '[data-slot=scroll-area-viewport]:has([data-slot=table])';

    $page = visit(route('components.table', absolute: false))
        ->resize(320, 800)
        ->assertAttribute("{$viewport} >> nth=0", 'tabindex', '0')
        ->keys("{$viewport} >> nth=0", 'ArrowRight')
        ->wait(0.5);

    expect($page->script("document.querySelector('{$viewport}').scrollLeft"))->toBeGreaterThan(0)
        ->and($page->script('document.documentElement.scrollWidth <= innerWidth'))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

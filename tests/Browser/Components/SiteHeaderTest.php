<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('the mobile menu scrolls its links when the screen is too short for them', function (): void {
    $viewport = '[data-slot=scroll-area-viewport]:has([data-slot=site-header-mobile-nav])';

    $page = visit(route('components.site-header', absolute: false))
        ->resize(390, 320)
        ->click('[data-slot=site-header-menu] button >> nth=0')
        ->assertVisible('[data-slot=site-header-mobile-nav]')
        ->assertPresent($viewport);

    $page->keys('[data-slot=site-header-mobile-nav] a >> nth=0', 'End')->wait(0.5);

    expect($page->script("(() => { const viewport = document.querySelector('{$viewport}'); return viewport.scrollTop > 0 && viewport.getBoundingClientRect().bottom <= innerHeight; })()"))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

<?php

declare(strict_types=1);

use Pest\Browser\Api\AwaitableWebpage;
use Pest\Browser\Api\PendingAwaitablePage;
use Pest\Browser\Api\Webpage;

/**
 * Waits up to two seconds for a JavaScript condition to hold, checking once per frame.
 */
function scrollAreaEventually(AwaitableWebpage|PendingAwaitablePage|Webpage $page, string $condition): bool
{
    return (bool) $page->script(<<<JS
        () => new Promise((resolve) => {
            const startedAt = performance.now();
            const check = () => {
                if ({$condition}) {
                    return resolve(true);
                }
                if (performance.now() - startedAt > 2000) {
                    return resolve(false);
                }
                requestAnimationFrame(check);
            };
            check();
        })
        JS);
}

/**
 * Builds a JavaScript expression for the scroll area root around the viewport with the given label.
 */
function scrollAreaRoot(string $viewportLabel): string
{
    return "document.querySelector('[aria-label=\"{$viewportLabel}\"]').closest('[data-slot=scroll-area]')";
}

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('a viewport with nothing focusable is a tab stop and scrolls with the keyboard', function (): void {
    $page = visit(route('components.scroll-area', absolute: false))
        ->assertAttribute('[aria-label="Tags"]', 'tabindex', '0')
        ->keys('[aria-label="Tags"]', 'ArrowDown');

    expect(scrollAreaEventually($page, 'document.querySelector(\'[aria-label="Tags"]\').scrollTop > 0'))->toBeTrue();

    $page->keys('[aria-label="Tags"]', 'PageDown');

    expect(scrollAreaEventually($page, 'document.querySelector(\'[aria-label="Tags"]\').scrollTop > 100'))->toBeTrue()
        ->and($page->script('document.activeElement.getAttribute("aria-label")'))->toBe('Tags');

    $page->assertNoJavaScriptErrors();
});

test('the thumb shows on hover and tracks the scroll position', function (): void {
    $root                      = scrollAreaRoot('Tags');
    $thumbOffsetFromTrackEnd   = "(() => { const bar = {$root}.querySelector('[data-slot=scroll-area-scrollbar]'); const thumb = bar.querySelector('[data-slot=scroll-area-thumb]'); return bar.getBoundingClientRect().bottom - thumb.getBoundingClientRect().bottom; })()";
    $thumbOffsetFromTrackStart = "(() => { const bar = {$root}.querySelector('[data-slot=scroll-area-scrollbar]'); const thumb = bar.querySelector('[data-slot=scroll-area-thumb]'); return thumb.getBoundingClientRect().top - bar.getBoundingClientRect().top; })()";

    $page = visit(route('components.scroll-area', absolute: false))
        ->hover('[aria-label="Tags"]');

    expect(scrollAreaEventually($page, "{$root}.querySelector('[data-slot=scroll-area-scrollbar]').hasAttribute('data-visible')"))->toBeTrue()
        ->and(scrollAreaEventually($page, "{$thumbOffsetFromTrackStart} < 3"))->toBeTrue();

    $page->keys('[aria-label="Tags"]', 'End');

    expect(scrollAreaEventually($page, "Math.abs({$thumbOffsetFromTrackEnd}) < 3"))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('the root marks the edges and the fades grow away from them', function (): void {
    $root       = scrollAreaRoot('Release notes');
    $fadeHeight = fn (string $edge): string => "{$root}.querySelector('[data-slot=scroll-area-fade][data-edge={$edge}]').getBoundingClientRect().height";

    $page = visit(route('components.scroll-area', absolute: false));

    expect(scrollAreaEventually($page, "{$root}.hasAttribute('data-at-y-start') && !{$root}.hasAttribute('data-at-y-end')"))->toBeTrue()
        ->and(scrollAreaEventually($page, "{$fadeHeight('top')} === 0 && {$fadeHeight('bottom')} > 0"))->toBeTrue();

    $page->keys('[aria-label="Release notes"]', 'PageDown');

    expect(scrollAreaEventually($page, "!{$root}.hasAttribute('data-at-y-start') && {$fadeHeight('top')} > 0"))->toBeTrue();

    $page->keys('[aria-label="Release notes"]', 'End');

    expect(scrollAreaEventually($page, "{$root}.hasAttribute('data-at-y-end') && {$fadeHeight('bottom')} === 0"))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('a horizontal scroll area scrolls sideways with the keyboard and its thumb follows', function (): void {
    $root      = scrollAreaRoot('Palette');
    $thumbLeft = "{$root}.querySelector('[data-slot=scroll-area-thumb]').getBoundingClientRect().left - {$root}.querySelector('[data-slot=scroll-area-scrollbar]').getBoundingClientRect().left";

    $page = visit(route('components.scroll-area', absolute: false))
        ->resize(1440, 900);

    expect(scrollAreaEventually($page, "{$root}.hasAttribute('data-overflow-x') && {$root}.querySelector('[data-slot=scroll-area-scrollbar][data-orientation=horizontal]').hasAttribute('data-visible')"))->toBeTrue()
        ->and(scrollAreaEventually($page, "{$thumbLeft} < 3"))->toBeTrue();

    $page->keys('[aria-label="Palette"]', 'ArrowRight');

    expect(scrollAreaEventually($page, 'document.querySelector(\'[aria-label="Palette"]\').scrollLeft > 0'))->toBeTrue()
        ->and(scrollAreaEventually($page, "{$thumbLeft} > 3"))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('content that overflows both ways shows both scrollbars and the corner', function (): void {
    $root = scrollAreaRoot('Releases');

    $page = visit(route('components.scroll-area', absolute: false))
        ->resize(1440, 900);

    expect(scrollAreaEventually($page, "{$root}.hasAttribute('data-overflow-x') && {$root}.hasAttribute('data-overflow-y') && {$root}.querySelectorAll('[data-slot=scroll-area-scrollbar][data-visible]').length === 2 && {$root}.querySelector('[data-slot=scroll-area-corner]') !== null"))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('the controller scrolls the area from outside and reports the edge', function (): void {
    $page = visit(route('components.scroll-area', absolute: false))
        ->click('Jump to the end')
        ->assertSeeIn('[data-test=tags-edge]', 'Edge: end');

    expect(scrollAreaEventually($page, scrollAreaRoot('Controlled tags') . ".hasAttribute('data-at-end')"))->toBeTrue();

    $page->click('Back to top')
        ->assertSeeIn('[data-test=tags-edge]', 'Edge: start')
        ->assertNoJavaScriptErrors();
});

test('a log that sticks to the end keeps new messages in view until the user scrolls up', function (): void {
    $root = scrollAreaRoot('Build log');

    $page = visit(route('components.scroll-area', absolute: false))
        ->click('Add message')
        ->assertSee('Build step 13 finished.');

    expect(scrollAreaEventually($page, "{$root}.hasAttribute('data-at-end') && {$root}.hasAttribute('data-sticking')"))->toBeTrue();

    $page->keys('[aria-label="Build log"]', 'PageUp');

    expect(scrollAreaEventually($page, "!{$root}.hasAttribute('data-at-end') && {$root}.querySelector('[data-slot=scroll-area-scroll-to-end]').hasAttribute('data-visible')"))->toBeTrue();

    $scrollTop        = 'document.querySelector(\'[aria-label="Build log"]\').scrollTop';
    $settledScrollTop = $page->wait(0.5)->script($scrollTop);

    $page->click('Add message')
        ->assertSee('Build step 14 finished.')
        ->wait(0.5);

    expect($page->script($scrollTop))->toBe($settledScrollTop);

    $page->click('Jump to latest');

    expect(scrollAreaEventually($page, "{$root}.hasAttribute('data-at-end') && {$root}.hasAttribute('data-sticking')"))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('a scroll area with a maximum height scrolls long content and shrinks to short content', function (): void {
    $root = scrollAreaRoot('Long list');

    $page = visit(route('components.scroll-area', absolute: false))
        ->keys('[aria-label="Long list"]', 'End');

    expect(scrollAreaEventually($page, "{$root}.hasAttribute('data-overflow-y') && !{$root}.hasAttribute('data-at-y-start') && {$root}.hasAttribute('data-at-y-end')"))->toBeTrue()
        ->and($page->script('document.querySelector(\'[aria-label="Long list"]\').clientHeight'))->toBeLessThanOrEqual(160)
        ->and($page->script('document.querySelector(\'[aria-label="Short list"]\').clientHeight'))->toBeLessThan(100);

    $page->assertNoJavaScriptErrors();
});

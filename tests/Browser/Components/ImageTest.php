<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

/**
 * Builds a JavaScript function that waits for the art-direction image to load, then
 * reports the file it shows, its natural and rendered shape, and every hero file downloaded.
 */
function artDirectedImageReport(): string
{
    return <<<'JS'
        async () => {
            const image = document.querySelector('[data-test=art-direction]');
            await image.decode();
            const { width, height } = image.getBoundingClientRect();
            const fileName = (url) => url.match(/(hero-\w+)/)?.[1];

            return {
                shown: fileName(image.currentSrc),
                ratio: Math.round((width / height) * 100) / 100,
                downloaded: [...new Set(performance.getEntriesByType('resource').map((entry) => fileName(entry.name)).filter(Boolean))],
            };
        }
        JS;
}

test('each screen size downloads only its own image, in its own shape', function (int $width, string $file, float $ratio): void {
    $page = visit(route('components.image', absolute: false), ['viewport' => ['width' => $width, 'height' => 900]]);

    expect($page->script(artDirectedImageReport()))->toEqual([
        'shown'      => $file,
        'ratio'      => $ratio,
        'downloaded' => [$file],
    ]);

    $page->assertNoJavaScriptErrors();
})->with([
    'phone'                => [390, 'hero-mobile', 0.8],
    'just below md'        => [767, 'hero-mobile', 0.8],
    'at the md breakpoint' => [768, 'hero-desktop', 2.67],
]);

test('images do not move the page as they load', function (int $width): void {
    $page = visit(route('components.image', absolute: false), ['viewport' => ['width' => $width, 'height' => 900]]);

    $shiftScore = $page->script(<<<'JS'
        async () => {
            let score = 0;
            new PerformanceObserver((list) => list.getEntries().forEach((entry) => { score += entry.value; }))
                .observe({ type: 'layout-shift', buffered: true });

            for (const image of document.querySelectorAll('[data-slot=image]')) {
                image.scrollIntoView({ block: 'end' });
                await image.decode();
            }

            await new Promise((resolve) => setTimeout(resolve, 200));

            return score;
        }
        JS);

    expect($shiftScore)->toBeLessThan(0.01);

    $page->assertNoJavaScriptErrors();
})->with([
    'phone'   => [390],
    'desktop' => [1280],
]);

test('an image with sources keeps the spacing its parent sets', function (): void {
    $gap = visit(route('components.image', absolute: false))->script(<<<'JS'
        () => {
            const image = document.querySelector('[data-test=art-direction]');
            const caption = image.closest('section').querySelector('p');

            return caption.getBoundingClientRect().top - image.getBoundingClientRect().bottom;
        }
        JS);

    expect($gap)->toEqual(16);
});

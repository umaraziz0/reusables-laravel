<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('a line chart draws its axis labels, legend and formatted value axis', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))->assertNoJavaScriptErrors();

    expect($page->script(readLineSeriesChart('line-chart', 'Revenue by plan, January to June'))['text'])
        ->toContain('Jan', 'Jun', 'Starter', 'Enterprise', '$20K')
        ->and($page->script(readLineSeriesChart('line-chart', 'Conversion rate by week'))['text'])
        ->toContain('W1', 'W6', '4%');
});

test('lines are coloured from the theme tokens, recoloured in dark mode, and not filled', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))->assertNoJavaScriptErrors();

    $light = $page->script(readLineSeriesChart('line-chart', 'Visitors by month and device'));

    $page->script("document.documentElement.classList.add('dark')");

    $dark = $page->script(readLineSeriesChart('line-chart', 'Visitors by month and device'))['strokes'];

    // --chart-1 and --chart-2 from resources/css/app.css, converted from oklch.
    expect($light['strokes'])->toContain('rgb(245,74,0)', 'rgb(0,150,137)')
        ->and($light['fills'])->toBe(0)
        ->and($dark)->toContain('rgb(20,71,230)', 'rgb(0,188,125)')
        ->and($dark)->not->toContain('rgb(245,74,0)');
});

test('markers show on hover only, on every point with dots, and on a point left without neighbours', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    $gappy = $page->script(readLineSeriesChart('line-chart', 'Signups and invites by day'));

    // Signups (--chart-1) miss Wednesday and Friday, leaving Thursday alone.
    expect($gappy['segments'])
        ->toMatchArray(['rgb(245,74,0)' => 3, 'rgb(0,150,137)' => 1])
        ->and($gappy['markers'])->toHaveCount(1)
        ->and($page->script(readLineSeriesChart('line-chart', 'Visitors by month and device'))['markers'])->toBeEmpty()
        ->and($page->script(readLineSeriesChart('line-chart', 'Visitors by month and device, with dots'))['markers'])->toHaveCount(12);
});

test('hovering a column shows each series marker, and moving away hides them again', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    $page->hover('[data-slot="line-chart"][aria-label="Visitors by month and device"] svg')->wait(1);

    $hovered = $page->script(readLineSeriesChart('line-chart', 'Visitors by month and device'))['markers'];

    // Move onto the chart above, off this one.
    $page->hover('[data-slot="line-chart"][aria-label="Desktop visitors by month"] svg')->wait(1);

    expect($hovered)->toHaveCount(2)
        ->and($page->script(readLineSeriesChart('line-chart', 'Visitors by month and device'))['markers'])->toBeEmpty();
});

test('point markers are ringed with the page background in dark mode, not white', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    $page->script("document.documentElement.classList.add('dark')");
    $page->wait(1);

    // Thursday's lone signups marker: dark --chart-1 inside a dark --background ring.
    expect($page->script(readLineSeriesChart('line-chart', 'Signups and invites by day'))['markers'])
        ->toBe([['fill' => 'rgb(20,71,230)', 'ring' => 'rgb(10,10,10)']]);
});

test('a loading line chart shows a skeleton and an empty one says so', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))
        ->assertSee('No data')
        ->assertNoJavaScriptErrors();

    $page->assertPresent('[data-slot="line-chart"][aria-label="Sessions by month (loading)"][aria-busy="true"] [data-slot="skeleton"]')
        ->assertPresent('[data-slot="line-chart"][aria-label="Churned accounts by month (no data)"] [data-slot="line-chart-empty"]');
});

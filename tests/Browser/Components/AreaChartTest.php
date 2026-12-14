<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('an area chart draws its axis labels, legend and formatted value axis', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))->assertNoJavaScriptErrors();

    expect($page->script(readLineSeriesChart('area-chart', 'Revenue by month and plan'))['text'])
        ->toContain('Jan', 'Jun', 'Starter', 'Enterprise', '$40K')
        ->and($page->script(readLineSeriesChart('area-chart', 'Conversion rate by week'))['text'])
        ->toContain('W1', 'W6', '4%');
});

test('lines are coloured from the theme tokens and recoloured in dark mode', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))->assertNoJavaScriptErrors();

    $light = $page->script(readLineSeriesChart('area-chart', 'Visitors by month and device'))['strokes'];

    $page->script("document.documentElement.classList.add('dark')");

    $dark = $page->script(readLineSeriesChart('area-chart', 'Visitors by month and device'))['strokes'];

    // --chart-1 and --chart-2 from resources/css/app.css, converted from oklch.
    expect($light)->toContain('rgb(245,74,0)', 'rgb(0,150,137)')
        ->and($dark)->toContain('rgb(20,71,230)', 'rgb(0,188,125)')
        ->and($dark)->not->toContain('rgb(245,74,0)');
});

test('a missing value breaks the line, and a point left without neighbours shows a marker', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    $gappy = $page->script(readLineSeriesChart('area-chart', 'Signups and invites by day'));
    $whole = $page->script(readLineSeriesChart('area-chart', 'Visitors by month and device'));

    // Signups (--chart-1) miss Wednesday and Friday, leaving Thursday alone.
    expect($gappy['segments'])
        ->toMatchArray(['rgb(245,74,0)' => 3, 'rgb(0,150,137)' => 1])
        ->and($gappy['markers'])->toHaveCount(1)
        ->and($whole['segments'])->toMatchArray(['rgb(245,74,0)' => 1, 'rgb(0,150,137)' => 1])
        ->and($whole['markers'])->toBeEmpty();
});

test('a loading area chart shows a skeleton and an empty one says so', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))
        ->assertSee('No data')
        ->assertNoJavaScriptErrors();

    $page->assertPresent('[data-slot="area-chart"][aria-label="Sessions by month (loading)"][aria-busy="true"] [data-slot="skeleton"]')
        ->assertPresent('[data-slot="area-chart"][aria-label="Churned accounts by month (no data)"] [data-slot="area-chart-empty"]');
});

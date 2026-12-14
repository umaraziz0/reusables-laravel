<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

/**
 * Reads the chart with the given accessible label: its axis and legend text,
 * the stroke colours of the lines the SVG renderer drew, how many unbroken
 * pieces each colour's lines have (a gap starts a new piece), and how many
 * point markers show without hovering.
 */
function readAreaChart(string $title): string
{
    return <<<JS
        (() => {
            const chart = document.querySelector('[data-slot="area-chart"][aria-label="{$title}"]');
            const lines = [...chart.querySelectorAll('svg path')]
                .filter((path) => path.getAttribute('fill') === 'none' && path.getAttribute('stroke')?.startsWith('rgb'));
            const segments = {};

            for (const line of lines) {
                const stroke = line.getAttribute('stroke');
                const pieces = (line.getAttribute('d').match(/M/g) ?? []).length;
                segments[stroke] = (segments[stroke] ?? 0) + pieces;
            }

            return {
                text: [...chart.querySelectorAll('svg text')].map((text) => text.textContent),
                strokes: Object.keys(segments),
                segments,
                markers: [...chart.querySelectorAll('svg path')]
                    .filter((path) => path.getAttribute('fill') !== 'none' && path.getAttribute('stroke')?.startsWith('rgb') && path.getAttribute('stroke-opacity') !== '0')
                    .length,
            };
        })()
        JS;
}

test('an area chart draws its axis labels, legend and formatted value axis', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))->assertNoJavaScriptErrors();

    expect($page->script(readAreaChart('Revenue by month and plan'))['text'])
        ->toContain('Jan', 'Jun', 'Starter', 'Enterprise', '$40K')
        ->and($page->script(readAreaChart('Conversion rate by week'))['text'])
        ->toContain('W1', 'W6', '4%');
});

test('lines are coloured from the theme tokens and recoloured in dark mode', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))->assertNoJavaScriptErrors();

    $light = $page->script(readAreaChart('Visitors by month and device'))['strokes'];

    $page->script("document.documentElement.classList.add('dark')");

    $dark = $page->script(readAreaChart('Visitors by month and device'))['strokes'];

    // --chart-1 and --chart-2 from resources/css/app.css, converted from oklch.
    expect($light)->toContain('rgb(245,74,0)', 'rgb(0,150,137)')
        ->and($dark)->toContain('rgb(20,71,230)', 'rgb(0,188,125)')
        ->and($dark)->not->toContain('rgb(245,74,0)');
});

test('a missing value breaks the line, and a point left without neighbours shows a marker', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    $gappy = $page->script(readAreaChart('Signups and invites by day'));
    $whole = $page->script(readAreaChart('Visitors by month and device'));

    // Signups (--chart-1) miss Wednesday and Friday, leaving Thursday alone.
    expect($gappy['segments'])
        ->toMatchArray(['rgb(245,74,0)' => 3, 'rgb(0,150,137)' => 1])
        ->and($gappy['markers'])->toBe(1)
        ->and($whole['segments'])->toMatchArray(['rgb(245,74,0)' => 1, 'rgb(0,150,137)' => 1])
        ->and($whole['markers'])->toBe(0);
});

test('a loading area chart shows a skeleton and an empty one says so', function (): void {
    $page = visit(route('components.charts.area-chart', absolute: false))
        ->assertSee('No data')
        ->assertNoJavaScriptErrors();

    $page->assertPresent('[data-slot="area-chart"][aria-label="Sessions by month (loading)"][aria-busy="true"] [data-slot="skeleton"]')
        ->assertPresent('[data-slot="area-chart"][aria-label="Churned accounts by month (no data)"] [data-slot="area-chart-empty"]');
});

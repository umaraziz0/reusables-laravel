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
 * pieces each colour's lines have (a gap starts a new piece), how many point
 * markers show without hovering, and how many shapes have a gradient fill.
 */
function readLineChart(string $title): string
{
    return <<<JS
        (() => {
            const chart = document.querySelector('[data-slot="line-chart"][aria-label="{$title}"]');
            const paths = [...chart.querySelectorAll('svg path')];
            const lines = paths.filter((path) => path.getAttribute('fill') === 'none' && path.getAttribute('stroke')?.startsWith('rgb'));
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
                markers: paths
                    .filter((path) => path.getAttribute('d')?.startsWith('M1 0A1') && path.getAttribute('fill-opacity') !== '0')
                    .length,
                fills: paths.filter((path) => path.getAttribute('fill')?.startsWith('url(')).length,
            };
        })()
        JS;
}

test('a line chart draws its axis labels, legend and formatted value axis', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))->assertNoJavaScriptErrors();

    expect($page->script(readLineChart('Revenue by plan, January to June'))['text'])
        ->toContain('Jan', 'Jun', 'Starter', 'Enterprise', '$20K')
        ->and($page->script(readLineChart('Conversion rate by week'))['text'])
        ->toContain('W1', 'W6', '4%');
});

test('lines are coloured from the theme tokens, recoloured in dark mode, and not filled', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))->assertNoJavaScriptErrors();

    $light = $page->script(readLineChart('Visitors by month and device'));

    $page->script("document.documentElement.classList.add('dark')");

    $dark = $page->script(readLineChart('Visitors by month and device'))['strokes'];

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

    $gappy = $page->script(readLineChart('Signups and invites by day'));

    // Signups (--chart-1) miss Wednesday and Friday, leaving Thursday alone.
    expect($gappy['segments'])
        ->toMatchArray(['rgb(245,74,0)' => 3, 'rgb(0,150,137)' => 1])
        ->and($gappy['markers'])->toBe(1)
        ->and($page->script(readLineChart('Visitors by month and device'))['markers'])->toBe(0)
        ->and($page->script(readLineChart('Visitors by month and device, with dots'))['markers'])->toBe(12);
});

test('a loading line chart shows a skeleton and an empty one says so', function (): void {
    $page = visit(route('components.charts.line-chart', absolute: false))
        ->assertSee('No data')
        ->assertNoJavaScriptErrors();

    $page->assertPresent('[data-slot="line-chart"][aria-label="Sessions by month (loading)"][aria-busy="true"] [data-slot="skeleton"]')
        ->assertPresent('[data-slot="line-chart"][aria-label="Churned accounts by month (no data)"] [data-slot="line-chart-empty"]');
});

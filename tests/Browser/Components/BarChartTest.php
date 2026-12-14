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
 * and the fill of each bar the SVG renderer drew.
 */
function readBarChart(string $title): string
{
    return <<<JS
        (() => {
            const chart = document.querySelector('[data-slot="bar-chart"][aria-label="{$title}"]');

            return {
                text: [...chart.querySelectorAll('svg text')].map((text) => text.textContent),
                fills: [...new Set([...chart.querySelectorAll('svg path')]
                    .map((path) => path.getAttribute('fill'))
                    .filter((fill) => fill?.startsWith('rgb')))],
            };
        })()
        JS;
}

test('a bar chart draws its axis labels, legend and formatted value axis', function (): void {
    $page = visit(route('components.charts.bar-chart', absolute: false))->assertNoJavaScriptErrors();

    expect($page->script(readBarChart('Revenue and costs by month'))['text'])
        ->toContain('Jan', 'Jun', 'Revenue', 'Costs', '$30K')
        ->and($page->script(readBarChart('Conversion rate by channel'))['text'])
        ->toContain('Search', 'Referral', '0%', '6%');
});

test('data labels show each bar\'s formatted value', function (): void {
    $page = visit(route('components.charts.bar-chart', absolute: false))->assertNoJavaScriptErrors()->wait(1);

    expect($page->script(readBarChart('Visits by traffic source, labelled'))['text'])
        ->toContain('4,820', '760')
        ->and($page->script(readBarChart('Visits by traffic source'))['text'])
        ->not->toContain('4,820');
});

test('bars are coloured from the theme tokens and recoloured in dark mode', function (): void {
    $page = visit(route('components.charts.bar-chart', absolute: false))->assertNoJavaScriptErrors();

    $light = $page->script(readBarChart('Revenue and costs by month'))['fills'];

    $page->script("document.documentElement.classList.add('dark')");

    $dark = $page->script(readBarChart('Revenue and costs by month'))['fills'];

    // --chart-1 and --chart-2 from resources/css/app.css, converted from oklch.
    expect($light)->toContain('rgb(245,74,0)', 'rgb(0,150,137)')
        ->and($dark)->toContain('rgb(20,71,230)', 'rgb(0,188,125)')
        ->and($dark)->not->toContain('rgb(245,74,0)');
});

test('a loading bar chart shows a skeleton and an empty one says so', function (): void {
    $page = visit(route('components.charts.bar-chart', absolute: false))
        ->assertSee('No data')
        ->assertNoJavaScriptErrors();

    $loading = $page->script(<<<'JS'
        (() => {
            const chart = document.querySelector('[data-slot="bar-chart"][aria-label="Orders by month (loading)"]');

            return {
                busy: chart.getAttribute('aria-busy'),
                skeleton: chart.querySelector('[data-slot="skeleton"]') !== null,
                svg: chart.querySelector('svg') !== null,
            };
        })()
        JS);

    expect($loading)->toBe([
        'busy'     => 'true',
        'skeleton' => true,
        'svg'      => false,
    ]);

    // Screen readers read only an image's label, so the empty state is in it.
    $page->assertPresent('[data-slot="bar-chart"][aria-label="Refunds by month (no data)"] [data-slot="bar-chart-empty"]');
});

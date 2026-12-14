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
 * Reads the chart with the given accessible label: its legend text, and the
 * fill and ring colours of the slices the SVG renderer drew. Slices carry a
 * 2px ring; legend icons carry none.
 */
function readPieChart(string $title): string
{
    return <<<JS
        (() => {
            const chart = document.querySelector('[data-slot="pie-chart"][aria-label="{$title}"]');

            return {
                text: [...chart.querySelectorAll('svg text')].map((text) => text.textContent),
                slices: [...chart.querySelectorAll('svg path')]
                    .filter((path) => path.getAttribute('stroke-width') === '2')
                    .map((path) => ({ fill: path.getAttribute('fill'), ring: path.getAttribute('stroke') })),
            };
        })()
        JS;
}

/**
 * Moves the mouse onto the first slice of the chart with the given label, at
 * a point between its outer and inner edges, and returns the tooltip's text.
 */
function hoverFirstPieSlice(string $title): string
{
    return <<<JS
        (async () => {
            const chart = document.querySelector('[data-slot="pie-chart"][aria-label="{$title}"]');
            chart.scrollIntoView({ block: 'center' });
            await new Promise((resolve) => setTimeout(resolve, 100));
            const slice = [...chart.querySelectorAll('svg path')].find((path) => path.getAttribute('stroke-width') === '2');
            const length = slice.getTotalLength();
            const outer = slice.getPointAtLength(length * 0.25);
            const inner = slice.getPointAtLength(length * 0.75);
            const box = chart.querySelector('svg').getBoundingClientRect();
            const x = box.left + (outer.x + inner.x) / 2;
            const y = box.top + (outer.y + inner.y) / 2;

            document.elementFromPoint(x, y).dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y }));
            await new Promise((resolve) => setTimeout(resolve, 500));

            return [...document.querySelectorAll('div')]
                .filter((element) => element.style.zIndex === '9999999' && element.style.display !== 'none')
                .map((element) => element.innerText.replace(/\\s+/g, ' ').trim())
                .join(' / ');
        })()
        JS;
}

test('a donut draws one slice per row in the theme colours, recoloured in dark mode', function (): void {
    $page = visit(route('components.charts.pie-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    $light = $page->script(readPieChart('Visitors by browser'));

    $page->script("document.documentElement.classList.add('dark')");
    $page->wait(1);

    $dark = $page->script(readPieChart('Visitors by browser'));

    // --chart-1 to --chart-5 and --background from resources/css/app.css, converted from oklch.
    expect($light['text'])->toBe(['Chrome', 'Safari', 'Firefox', 'Edge', 'Other'])
        ->and($light['slices'])->toBe([
            ['fill' => 'rgb(245,74,0)', 'ring' => 'rgb(255,255,255)'],
            ['fill' => 'rgb(0,150,137)', 'ring' => 'rgb(255,255,255)'],
            ['fill' => 'rgb(16,78,100)', 'ring' => 'rgb(255,255,255)'],
            ['fill' => 'rgb(255,185,0)', 'ring' => 'rgb(255,255,255)'],
            ['fill' => 'rgb(254,154,0)', 'ring' => 'rgb(255,255,255)'],
        ])
        ->and($dark['slices'][0])->toBe(['fill' => 'rgb(20,71,230)', 'ring' => 'rgb(10,10,10)']);
});

test('custom colours replace the theme colours, and rows without a value get no slice', function (): void {
    $page = visit(route('components.charts.pie-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    $custom = $page->script(readPieChart('Revenue by plan, custom colours'));
    $gappy  = $page->script(readPieChart('Visitors by browser, with gaps'));

    // --chart-3, --chart-4 and --chart-5. Opera (null) and Brave (0) are left out.
    expect(array_column($custom['slices'], 'fill'))->toBe(['rgb(16,78,100)', 'rgb(255,185,0)', 'rgb(254,154,0)'])
        ->and($gappy['text'])->toBe(['Chrome', 'Safari', 'Firefox'])
        ->and($gappy['slices'])->toHaveCount(3);
});

test('hovering a slice shows its value and share of the whole', function (): void {
    $page = visit(route('components.charts.pie-chart', absolute: false))
        ->assertNoJavaScriptErrors()
        ->wait(1);

    // Starter is $6,300 of $42,800.
    expect($page->script(hoverFirstPieSlice('Revenue by plan')))
        ->toBe('Starter $6,300.00 (14.7%)');
});

test('a loading pie chart shows a skeleton and an empty one says so', function (): void {
    $page = visit(route('components.charts.pie-chart', absolute: false))
        ->assertSee('No data')
        ->assertNoJavaScriptErrors();

    $page->assertPresent('[data-slot="pie-chart"][aria-label="Sessions by device (loading)"][aria-busy="true"] [data-slot="skeleton"]')
        ->assertPresent('[data-slot="pie-chart"][aria-label="Churned accounts by reason (no data)"] [data-slot="pie-chart-empty"]');
});

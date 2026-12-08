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

test('scorecards show their title and formatted number', function (): void {
    visit(route('components.scorecard', absolute: false))
        ->assertSee('Total users')
        ->assertSee('12,480')
        ->assertSee('$48,215.50')
        ->assertSee('18.4%')
        ->assertSee('1.2M')
        ->assertNoJavaScriptErrors();
});

test('a trend shows a signed change coloured by whether it is good', function (): void {
    $page = visit(route('components.scorecard', absolute: false))
        ->assertSee('+12.5%')
        ->assertSee('vs last month')
        ->assertNoJavaScriptErrors();

    $trends = $page->script(<<<'JS'
        [...document.querySelectorAll('[data-slot="scorecard-trend"]')].map((trend) => [
            trend.closest('[data-slot="scorecard"]').querySelector('dt').textContent.trim(),
            trend.textContent.replace(/\s+/g, ' ').trim(),
            trend.dataset.direction,
            trend.dataset.sentiment,
        ])
        JS);

    expect($trends)->toBe([
        ['Monthly revenue', '+12.5% vs last month', 'up', 'positive'],
        ['Active users', '-4.2% vs last week', 'down', 'negative'],
        ['Avg. response time', '-8% vs last week', 'down', 'positive'],
        ['Signups', '0% vs yesterday', 'flat', 'neutral'],
        ['Recurring revenue', '+3.1% vs last quarter', 'up', 'positive'],
    ]);
});

test('a scorecard shows its description', function (): void {
    visit(route('components.scorecard', absolute: false))
        ->assertSee('Billed across 312 active plans')
        ->assertNoJavaScriptErrors();
});

test('a loading scorecard keeps its title and shows skeletons instead of its data', function (): void {
    $page = visit(route('components.scorecard', absolute: false))->assertNoJavaScriptErrors();

    $loading = $page->script(<<<'JS'
        (() => {
            const card = [...document.querySelectorAll('[data-slot="scorecard"]')]
                .find((scorecard) => scorecard.querySelector('dt').textContent.trim() === 'Net revenue');

            return {
                busy: card.getAttribute('aria-busy'),
                skeletons: card.querySelectorAll('[data-slot="skeleton"]').length,
                value: card.querySelector('[data-slot="scorecard-value"]').textContent.trim(),
                trend: card.querySelector('[data-slot="scorecard-trend"]') !== null,
                description: card.querySelector('[data-slot="scorecard-description"]') !== null,
            };
        })()
        JS);

    expect($loading)->toBe([
        'busy'        => 'true',
        'skeletons'   => 3,
        'value'       => 'Loading',
        'trend'       => false,
        'description' => false,
    ]);
});

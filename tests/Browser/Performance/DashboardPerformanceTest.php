<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

/*
 * The example to copy for a user-facing page: load it in a real browser and
 * read Web Vitals from the browser's own buffered performance entries. It
 * checks layout shift and long animation frames only. Load-time metrics such as LCP
 * vary too much on CI runners to gate on.
 * See docs/adr/0002-component-performance-proxies.md.
 */

/**
 * Resolves with the page's cumulative layout shift (CLS, ignoring shifts
 * right after input) and its longest animation frame in milliseconds, which
 * is how long the main thread kept the page from responding. Buffered
 * `longtask` entries missed a 300 ms blocking script; these caught it.
 */
const PAGE_VITALS_SCRIPT = <<<'JS'
    new Promise((resolve) => {
        const read = (type) => new Promise((done) => {
            new PerformanceObserver((list, observer) => {
                observer.disconnect();
                done(list.getEntries());
            }).observe({ type, buffered: true });
            setTimeout(() => done([]), 500);
        });

        Promise.all([read('layout-shift'), read('long-animation-frame')]).then(([shifts, frames]) => resolve({
            cls: shifts.filter((shift) => !shift.hadRecentInput).reduce((total, shift) => total + shift.value, 0),
            longestFrame: Math.max(0, ...frames.map((frame) => frame.duration)),
        }));
    })
    JS;

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('the dashboard loads without layout shift or long animation frames', function (): void {
    $page = visit(route('dashboard', absolute: false))
        ->assertNoJavaScriptErrors();

    /** @var array{cls: float|int, longestFrame: float|int} $vitals */
    $vitals = $page->script(PAGE_VITALS_SCRIPT);

    expect($vitals['cls'])->toBeLessThan(0.1)
        ->and($vitals['longestFrame'])->toBeLessThan(200);
});

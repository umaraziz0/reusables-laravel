<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

/**
 * Builds a script that returns the visible controls of the showcase example with the given heading.
 * Each control is its aria-label, its text, or "…" for an ellipsis, plus how many lines the list spans.
 */
function paginationVisibleLayoutScript(string $heading): string
{
    $headingLiteral = json_encode($heading, JSON_THROW_ON_ERROR);

    return <<<JS
        (() => {
            const section = [...document.querySelectorAll('section')]
                .find((element) => element.querySelector('h3')?.textContent.trim() === {$headingLiteral});
            const items = [...section.querySelectorAll('nav li')].filter((item) => item.checkVisibility());
            const controls = items.map((item) => {
                const control = item.firstElementChild;

                return control.getAttribute('aria-label') ?? (control.textContent.trim() || '…');
            });

            return { controls, lines: new Set(items.map((item) => item.offsetTop)).size };
        })()
        JS;
}

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('on a phone, pagination shows only the steps and the current page on one line', function (string $heading, array $expectedControls): void {
    $page = visit(route('components.pagination', absolute: false))
        ->resize(390, 844)
        ->assertNoJavaScriptErrors();

    expect($page->script(paginationVisibleLayoutScript($heading)))->toBe(['controls' => $expectedControls, 'lines' => 1]);
})->with([
    'with first and last'      => ['With first and last', ['First page', 'Previous page', '10', 'Next page', 'Last page']],
    'edges with more siblings' => ['Show edges with more siblings', ['Previous page', '25', 'Next page']],
]);

test('on a wide screen, pagination shows every page link and ellipsis', function (): void {
    $page = visit(route('components.pagination', absolute: false))
        ->resize(1280, 800)
        ->assertNoJavaScriptErrors();

    expect($page->script(paginationVisibleLayoutScript('Show edges with more siblings')))->toBe([
        'controls' => ['Previous page', '1', '…', '23', '24', '25', '26', '27', '…', '50', 'Next page'],
        'lines'    => 1,
    ]);
});

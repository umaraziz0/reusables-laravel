<?php

declare(strict_types=1);

use App\Enums\Ability\UserAbility;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Spatie\Permission\Models\Role as RoleModel;
use Tests\BrowserTestCase;
use Tests\TestCase;

pest()->tia()
    ->baselined()
    ->filtered();

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind a different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

pest()->extend(BrowserTestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Browser');

pest()->extend(TestCase::class)->in('Unit');

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

/**
 * Plain-text password that satisfies configured Password::defaults() rules
 * (mixed case, letters, numbers, symbols, uncompromised).
 */
function validTestPassword(): string
{
    return 'Zx7!kQm9@pL2#vR';
}

/**
 * Authenticate a request to the private API with Sanctum and a whitelisted IP.
 *
 * @param  array<int, UserAbility>  $abilities
 */
function authenticatePrivateApi(array $abilities = [UserAbility::View]): User
{
    config(['api.allowed_ips' => ['127.0.0.1']]);

    $user = User::factory()->create();
    Sanctum::actingAs($user, array_map(
        fn (UserAbility $ability): string => $ability->value,
        $abilities,
    ));

    return $user;
}

/**
 * Creates a superadmin, who can open every page, creating the superadmin
 * role first.
 */
function createSuperadmin(): User
{
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);

    return $user;
}

/**
 * Returns a browser script that reads the line or area chart whose
 * `data-slot` is `$slot` and whose accessible label is `$title`: its axis and
 * legend text, the stroke colours of the lines the SVG renderer drew, how
 * many unbroken pieces each colour's lines have (a gap starts a new piece),
 * the fill and ring colours of the point markers showing, and how many
 * shapes have a gradient fill.
 */
function readLineSeriesChart(string $slot, string $title): string
{
    return <<<JS
        (() => {
            const chart = document.querySelector('[data-slot="{$slot}"][aria-label="{$title}"]');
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
                    .map((path) => ({ fill: path.getAttribute('fill'), ring: path.getAttribute('stroke') })),
                fills: paths.filter((path) => path.getAttribute('fill')?.startsWith('url(')).length,
            };
        })()
        JS;
}

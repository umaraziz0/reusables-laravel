<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Illuminate\Support\Sleep;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;
use Symfony\Component\HttpFoundation\Response;

beforeEach(function (): void {
    Sleep::fake();
    RoleModel::query()->firstOrCreate(
        ['name' => Role::SUPERADMIN->value, 'guard_name' => 'web'],
    );
    $this->superadmin = User::factory()->create(['created_at' => now()->subMonth()]);
    $this->superadmin->assignRole(Role::SUPERADMIN->value);
});

/**
 * Sends the partial reload the page makes for `$props`, the way `<Deferred>`
 * and `<WhenVisible>` do.
 *
 * @param  array<string, mixed>  $query
 * @return TestResponse<Response>
 */
function reloadDataFetchingProps(string $props, array $query = []): TestResponse
{
    $url     = route('components.data-fetching', $query);
    $version = test()
        ->actingAs(test()->superadmin)
        ->get($url)
        ->viewData('page')['version'];

    return test()->get($url, [
        'X-Inertia'                   => 'true',
        'X-Inertia-Version'           => $version,
        'X-Inertia-Partial-Component' => 'components/DataFetching',
        'X-Inertia-Partial-Data'      => $props,
    ]);
}

test('data fetching renders the page before its widgets load', function (): void {
    $this->actingAs($this->superadmin)
        ->get(route('components.data-fetching'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('components/DataFetching')
            ->where('scenario', 'success')
            ->missing('stats')
            ->missing('users')
            ->missing('latestUsers'));
});

test('data fetching loads the user stats in their own group', function (): void {
    User::factory()->count(2)->create(['created_at' => now()->subDays(2)]);
    User::factory()->unverified()->create(['created_at' => now()->subMonth()]);

    $this->actingAs($this->superadmin)
        ->get(route('components.data-fetching'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->loadDeferredProps('stats', fn (Assert $reload): Assert => $reload
                ->where('stats', ['total' => 4, 'verified' => 3, 'joinedThisWeek' => 2])
                ->missing('users')));
});

test('data fetching loads the requested page of users in their own group', function (): void {
    User::factory()->count(11)->create();

    $this->actingAs($this->superadmin)
        ->get(route('components.data-fetching', ['page' => 2]))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->loadDeferredProps('users', fn (Assert $reload): Assert => $reload
                ->has('users.data', 2)
                ->where('users.meta.current_page', 2)
                ->where('users.meta.total', 12)
                ->has('users.data.0', fn (Assert $user): Assert => $user
                    ->hasAll(['uuid', 'name', 'email', 'country_code', 'phone_number', 'created_at']))
                ->missing('stats')));
});

test('data fetching serves a cached page of users again', function (): void {
    reloadDataFetchingProps('users')->assertOk();

    reloadDataFetchingProps('users')
        ->assertOk()
        ->assertJsonPath('props.users.data.0.uuid', $this->superadmin->uuid);
});

test('data fetching loads an empty page of users for the empty scenario', function (): void {
    $this->actingAs($this->superadmin)
        ->get(route('components.data-fetching', ['scenario' => 'empty']))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('scenario', 'empty')
            ->loadDeferredProps('users', fn (Assert $reload): Assert => $reload
                ->has('users.data', 0)
                ->where('users.meta.total', 0)));
});

test('data fetching rescues the users widget for the error scenario', function (): void {
    reloadDataFetchingProps('users', ['scenario' => 'error'])
        ->assertOk()
        ->assertJsonMissingPath('props.users')
        ->assertJsonPath('rescuedProps', ['users']);
});

test('data fetching loads the latest users only when the page asks for them', function (): void {
    $newest = User::factory()->create(['name' => 'Newest User', 'created_at' => now()]);
    User::factory()->count(5)->create(['created_at' => now()->subDay()]);

    $this->actingAs($this->superadmin)
        ->get(route('components.data-fetching'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->missing('latestUsers')
            ->loadDeferredProps(fn (Assert $reload): Assert => $reload->missing('latestUsers'))
            ->reloadOnly('latestUsers', fn (Assert $reload): Assert => $reload
                ->has('latestUsers', 5)
                ->where('latestUsers.0.uuid', $newest->uuid)));
});

test('data fetching rejects an unknown scenario or page', function (array $query, string $field): void {
    $this->actingAs($this->superadmin)
        ->from(route('components.data-fetching'))
        ->get(route('components.data-fetching', $query))
        ->assertSessionHasErrors($field);
})->with([
    'unknown scenario' => [['scenario' => 'slow'], 'scenario'],
    'page below one'   => [['page' => 0], 'page'],
]);

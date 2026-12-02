<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

beforeEach(function (): void {
    RoleModel::query()->firstOrCreate(
        ['name' => Role::SUPERADMIN->value, 'guard_name' => 'web'],
    );
});

test('users index returns a page of users through the user resource', function (): void {
    $superadmin = User::factory()->create(['created_at' => '2026-01-01 00:00:00']);
    $superadmin->assignRole(Role::SUPERADMIN->value);
    User::factory()->withIndonesianPhoneNumber()->count(11)->create();

    $response = $this->actingAs($superadmin)->getJson(route('components.data-fetching.users'));

    $response->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('message', 'Users retrieved successfully')
        ->assertJsonCount(10, 'data')
        ->assertJsonPath('meta.current_page', 1)
        ->assertJsonPath('meta.last_page', 2)
        ->assertJsonPath('meta.total', 12)
        ->assertJsonPath('data.0', [
            'uuid'         => $superadmin->uuid,
            'name'         => $superadmin->name,
            'email'        => $superadmin->email,
            'country_code' => null,
            'phone_number' => null,
            'created_at'   => '2026-01-01 00:00:00',
        ]);
});

test('users index returns the requested page', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);
    User::factory()->count(11)->create();

    $response = $this->actingAs($superadmin)->getJson(route('components.data-fetching.users', ['page' => 2]));

    $response->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.current_page', 2);
});

test('users index serves a cached page again after shaping it with the user resource', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $this->actingAs($superadmin)->getJson(route('components.data-fetching.users'))->assertOk();

    $this->actingAs($superadmin)->getJson(route('components.data-fetching.users'))
        ->assertOk()
        ->assertJsonPath('data.0.uuid', $superadmin->uuid);

    $this->actingAs($superadmin)->getJson(route('components.data-fetching.users', ['scenario' => 'invalid']))
        ->assertOk()
        ->assertJsonPath('data.uuid', $superadmin->uuid);
});

test('users index returns a single user instead of a list for the invalid scenario', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)->getJson(route('components.data-fetching.users', ['scenario' => 'invalid', 'page' => 99]));

    $response->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('data.uuid', $superadmin->uuid)
        ->assertJsonPath('data.email', $superadmin->email)
        ->assertJsonMissingPath('meta');
});

test('users index returns an empty page for the empty scenario', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)->getJson(route('components.data-fetching.users', ['scenario' => 'empty']));

    $response->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonCount(0, 'data')
        ->assertJsonPath('meta.total', 0)
        ->assertJsonPath('meta.current_page', 1)
        ->assertJsonPath('meta.last_page', 1);
});

test('users index fails with a server error for the error scenario', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)->getJson(route('components.data-fetching.users', ['scenario' => 'error']));

    $response->assertInternalServerError()
        ->assertJsonPath('success', false)
        ->assertJsonPath('message', 'Users could not be retrieved');
});

test('users index rejects an unknown scenario or page', function (array $query, string $field): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)->getJson(route('components.data-fetching.users', $query));

    $response->assertUnprocessable()->assertJsonValidationErrors($field);
})->with([
    'unknown scenario' => [['scenario' => 'slow'], 'scenario'],
    'page below one'   => [['page' => 0], 'page'],
]);

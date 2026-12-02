<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Role as RoleModel;

beforeEach(function (): void {
    RoleModel::query()->firstOrCreate(
        ['name' => Role::SUPERADMIN->value, 'guard_name' => 'web'],
    );
});

test('component preview index requires authentication', function (): void {
    $response = $this->get(route('components.index'));

    $response->assertRedirect(route('login', absolute: false));
});

test('component preview index requires superadmin role', function (): void {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('components.index'));

    $response->assertForbidden();
});

test('component preview index redirects to buttons for superadmin', function (): void {
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($user)->get(route('components.index'));

    $response->assertRedirect(route('components.buttons'));
});

test('component preview pages require authentication', function (string $routeName): void {
    $response = $this->get(route($routeName));

    $response->assertRedirect(route('login', absolute: false));
})->with([
    'alert'                    => 'components.alert',
    'badges'                   => 'components.badges',
    'breadcrumbs'              => 'components.breadcrumbs',
    'buttons'                  => 'components.buttons',
    'collapsible'              => 'components.collapsible',
    'data fetching'            => 'components.data-fetching',
    'data fetching users'      => 'components.data-fetching.users',
    'pagination'               => 'components.pagination',
    'skeleton'                 => 'components.skeleton',
    'table'                    => 'components.table',
    'form input field'         => 'components.form.input-field',
    'form input group field'   => 'components.form.input-group-field',
    'form phone number field'  => 'components.form.phone-number-field',
    'form select field'        => 'components.form.select-field',
    'form search select field' => 'components.form.search-select-field',
    'form textarea field'      => 'components.form.textarea-field',
    'form checkbox field'      => 'components.form.checkbox-field',
    'form radio field'         => 'components.form.radio-field',
    'form switch field'        => 'components.form.switch-field',
]);

test('component preview pages require superadmin role', function (string $routeName): void {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route($routeName));

    $response->assertForbidden();
})->with([
    'alert'                    => 'components.alert',
    'badges'                   => 'components.badges',
    'breadcrumbs'              => 'components.breadcrumbs',
    'buttons'                  => 'components.buttons',
    'collapsible'              => 'components.collapsible',
    'data fetching'            => 'components.data-fetching',
    'data fetching users'      => 'components.data-fetching.users',
    'pagination'               => 'components.pagination',
    'skeleton'                 => 'components.skeleton',
    'table'                    => 'components.table',
    'form input field'         => 'components.form.input-field',
    'form input group field'   => 'components.form.input-group-field',
    'form phone number field'  => 'components.form.phone-number-field',
    'form select field'        => 'components.form.select-field',
    'form search select field' => 'components.form.search-select-field',
    'form textarea field'      => 'components.form.textarea-field',
    'form checkbox field'      => 'components.form.checkbox-field',
    'form radio field'         => 'components.form.radio-field',
    'form switch field'        => 'components.form.switch-field',
]);

test('superadmin can view component preview pages', function (string $routeName): void {
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($user)->get(route($routeName));

    $response->assertSuccessful();
})->with([
    'alert'                    => 'components.alert',
    'badges'                   => 'components.badges',
    'breadcrumbs'              => 'components.breadcrumbs',
    'buttons'                  => 'components.buttons',
    'collapsible'              => 'components.collapsible',
    'data fetching'            => 'components.data-fetching',
    'data fetching users'      => 'components.data-fetching.users',
    'pagination'               => 'components.pagination',
    'skeleton'                 => 'components.skeleton',
    'table'                    => 'components.table',
    'form input field'         => 'components.form.input-field',
    'form input group field'   => 'components.form.input-group-field',
    'form phone number field'  => 'components.form.phone-number-field',
    'form select field'        => 'components.form.select-field',
    'form search select field' => 'components.form.search-select-field',
    'form textarea field'      => 'components.form.textarea-field',
    'form checkbox field'      => 'components.form.checkbox-field',
    'form radio field'         => 'components.form.radio-field',
    'form switch field'        => 'components.form.switch-field',
]);

test('table preview paginates hardcoded invoices', function (): void {
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($user)->get(route('components.table', ['page' => 2]));

    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('components/Table')
        ->where('invoices.current_page', 2)
        ->where('invoices.per_page', 10)
        ->where('invoices.total', 47)
        ->where('invoices.last_page', 5)
        ->has('invoices.data', 10)
        ->where('invoices.data.0.number', 'INV-011'));
});

test('data fetching preview renders the data fetching page', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)->get(route('components.data-fetching'));

    $response->assertInertia(fn (Assert $page): Assert => $page->component('components/DataFetching'));
});

test('component previews return not found when disabled', function (): void {
    config(['app.component_previews' => false]);
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $this->get(route('components.buttons'))->assertNotFound();
    $this->actingAs($superadmin)->get(route('components.buttons'))->assertNotFound();
    $this->actingAs($superadmin)->getJson(route('components.data-fetching.users'))->assertNotFound();
});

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

dataset('component preview routes', [
    'accordion'                    => 'components.accordion',
    'alert'                        => 'components.alert',
    'avatar'                       => 'components.avatar',
    'badges'                       => 'components.badges',
    'breadcrumbs'                  => 'components.breadcrumbs',
    'buttons'                      => 'components.buttons',
    'card'                         => 'components.card',
    'collapsible'                  => 'components.collapsible',
    'data fetching'                => 'components.data-fetching',
    'data mutation'                => 'components.data-mutation',
    'dialog'                       => 'components.dialog',
    'drawer'                       => 'components.drawer',
    'error page'                   => 'components.error-page',
    'file input'                   => 'components.file-input',
    'image'                        => 'components.image',
    'menu'                         => 'components.menu',
    'navigation menu'              => 'components.navigation-menu',
    'number input'                 => 'components.number-input',
    'otp input'                    => 'components.otp-input',
    'pagination'                   => 'components.pagination',
    'password input'               => 'components.password-input',
    'popover'                      => 'components.popover',
    'scorecard'                    => 'components.scorecard',
    'scroll area'                  => 'components.scroll-area',
    'segmented control'            => 'components.segmented-control',
    'separator'                    => 'components.separator',
    'site footer'                  => 'components.site-footer',
    'site header'                  => 'components.site-header',
    'skeleton'                     => 'components.skeleton',
    'spinner'                      => 'components.spinner',
    'table'                        => 'components.table',
    'tabs'                         => 'components.tabs',
    'toast'                        => 'components.toast',
    'tooltip'                      => 'components.tooltip',
    'form input field'             => 'components.form.input-field',
    'form input group field'       => 'components.form.input-group-field',
    'form number field'            => 'components.form.number-field',
    'form password field'          => 'components.form.password-field',
    'form phone number field'      => 'components.form.phone-number-field',
    'form select field'            => 'components.form.select-field',
    'form search select field'     => 'components.form.search-select-field',
    'form textarea field'          => 'components.form.textarea-field',
    'form captcha field'           => 'components.form.captcha-field',
    'form checkbox field'          => 'components.form.checkbox-field',
    'form radio field'             => 'components.form.radio-field',
    'form switch field'            => 'components.form.switch-field',
    'form date picker field'       => 'components.form.date-picker-field',
    'form date range picker field' => 'components.form.date-range-picker-field',
    'form file field'              => 'components.form.file-field',
    'form file dropzone field'     => 'components.form.file-dropzone-field',
    'charts bar chart'             => 'components.charts.bar-chart',
    'charts area chart'            => 'components.charts.area-chart',
    'charts line chart'            => 'components.charts.line-chart',
    'charts pie chart'             => 'components.charts.pie-chart',
]);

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
})->with('component preview routes');

test('component preview pages require superadmin role', function (string $routeName): void {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route($routeName));

    $response->assertForbidden();
})->with('component preview routes');

test('superadmin can view component preview pages', function (string $routeName): void {
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($user)->get(route($routeName));

    $response->assertSuccessful();
})->with('component preview routes');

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

test('data mutation preview renders the data mutation page', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)->get(route('components.data-mutation'));

    $response->assertInertia(fn (Assert $page): Assert => $page->component('components/DataMutation'));
});

test('component previews return not found when disabled', function (): void {
    config(['app.component_previews' => false]);
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $this->get(route('components.buttons'))->assertNotFound();
    $this->actingAs($superadmin)->get(route('components.buttons'))->assertNotFound();
    $this->actingAs($superadmin)->get(route('components.data-fetching'))->assertNotFound();
});

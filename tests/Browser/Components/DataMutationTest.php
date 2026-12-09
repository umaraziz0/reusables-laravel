<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

/**
 * Reads the value of each typed field in the create user form.
 */
const FIELD_VALUES_SCRIPT = <<<'JS'
    ['name', 'email', 'phone_number', 'password', 'password_confirmation']
        .map((name) => document.querySelector(`form [name="${name}"]`).value)
    JS;

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('a successful simulated save clears the form', function (): void {
    $page = visit(route('components.data-mutation', absolute: false))
        ->type('name', 'Ada Lovelace')
        ->type('email', 'ada.preview@example.com')
        ->type('phone_number', '81234567890')
        ->type('password', validTestPassword())
        ->type('password_confirmation', validTestPassword())
        ->click('button[type=submit]')
        ->assertSeeIn('[data-test=created-user]', 'ada.preview@example.com')
        ->wait(1)
        ->assertNoJavaScriptErrors();

    expect($page->script(FIELD_VALUES_SCRIPT))->toBe(['', '', '', '', '']);
});

test('a failed save keeps the typed values', function (): void {
    $page = visit(route('components.data-mutation', absolute: false))
        ->click('Handled error')
        ->type('name', 'Ada Lovelace')
        ->type('email', 'ada.preview@example.com')
        ->type('phone_number', '81234567890')
        ->type('password', validTestPassword())
        ->type('password_confirmation', validTestPassword())
        ->click('button[type=submit]')
        ->assertSee('The user could not be created. Please try again.')
        ->wait(1)
        ->assertNoJavaScriptErrors();

    expect($page->script(FIELD_VALUES_SCRIPT))->toBe([
        'Ada Lovelace',
        'ada.preview@example.com',
        '81234567890',
        validTestPassword(),
        validTestPassword(),
    ]);
});

test('a successful save after a failed one still clears the form', function (): void {
    $page = visit(route('components.data-mutation', absolute: false))
        ->click('Handled error')
        ->type('name', 'Ada Lovelace')
        ->type('email', 'ada.preview@example.com')
        ->type('phone_number', '81234567890')
        ->type('password', validTestPassword())
        ->type('password_confirmation', validTestPassword())
        ->click('button[type=submit]')
        ->assertSee('The user could not be created. Please try again.')
        ->click('button[aria-pressed]:has-text("Success")')
        ->click('button[type=submit]')
        ->assertSeeIn('[data-test=created-user]', 'ada.preview@example.com')
        ->wait(1)
        ->assertNoJavaScriptErrors();

    expect($page->script(FIELD_VALUES_SCRIPT))->toBe(['', '', '', '', '']);
});

test('an unexpected server error shows a failure on the page and keeps the typed values', function (): void {
    $page = visit(route('components.data-mutation', absolute: false))
        ->click('Unexpected error')
        ->type('name', 'Ada Lovelace')
        ->type('email', 'ada.preview@example.com')
        ->type('phone_number', '81234567890')
        ->type('password', validTestPassword())
        ->type('password_confirmation', validTestPassword())
        ->click('button[type=submit]')
        ->assertSee('Something went wrong on the server. Please try again.')
        ->assertPathIs(route('components.data-mutation', absolute: false))
        ->assertNoJavaScriptErrors();

    expect($page->script(FIELD_VALUES_SCRIPT))->toBe([
        'Ada Lovelace',
        'ada.preview@example.com',
        '81234567890',
        validTestPassword(),
        validTestPassword(),
    ]);
});

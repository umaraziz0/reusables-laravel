<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Illuminate\Support\Sleep;
use Spatie\Permission\Models\Role as RoleModel;

beforeEach(function (): void {
    RoleModel::query()->firstOrCreate(
        ['name' => Role::SUPERADMIN->value, 'guard_name' => 'web'],
    );
});

test('store user simulates creating the user without saving it', function (): void {
    Sleep::fake();
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->from(route('components.data-mutation'))
        ->post(route('components.data-mutation.users.store'), [
            'name'                  => 'Siti Rahma',
            'email'                 => 'Siti@Example.com',
            'password'              => validTestPassword(),
            'password_confirmation' => validTestPassword(),
            'country_code'          => '+62',
            'phone_number'          => '81234567890',
        ]);

    $response->assertRedirect(route('components.data-mutation'))
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast.type', 'success')
        ->assertInertiaFlash('toast.message', 'User created.')
        ->assertInertiaFlash('createdUser', [
            'uuid'         => null,
            'name'         => 'Siti Rahma',
            'email'        => 'siti@example.com',
            'country_code' => '+62',
            'phone_number' => '81234567890',
            'created_at'   => null,
        ])
        ->assertInertiaFlashMissing('createUserError');
    $this->assertDatabaseMissing('users', ['email' => 'siti@example.com']);
    Sleep::assertSleptTimes(1);
});

test('store user flashes a failure without saving the user for the error scenario', function (): void {
    Sleep::fake();
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->from(route('components.data-mutation'))
        ->post(route('components.data-mutation.users.store'), [
            'scenario'              => 'error',
            'name'                  => 'Siti Rahma',
            'email'                 => 'siti@example.com',
            'password'              => validTestPassword(),
            'password_confirmation' => validTestPassword(),
        ]);

    $response->assertRedirect(route('components.data-mutation'))
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('createUserError', 'The user could not be created. Please try again.')
        ->assertInertiaFlashMissing('createdUser')
        ->assertInertiaFlashMissing('toast');
    $this->assertDatabaseMissing('users', ['email' => 'siti@example.com']);
    Sleep::assertSleptTimes(1);
});

test('store user fails with a server error without saving the user for the unexpected scenario', function (): void {
    Sleep::fake();
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->from(route('components.data-mutation'))
        ->post(route('components.data-mutation.users.store'), [
            'scenario'              => 'unexpected',
            'name'                  => 'Siti Rahma',
            'email'                 => 'siti@example.com',
            'password'              => validTestPassword(),
            'password_confirmation' => validTestPassword(),
        ]);

    $response->assertInternalServerError();
    $this->assertDatabaseMissing('users', ['email' => 'siti@example.com']);
    Sleep::assertSleptTimes(1);
});

test('store user rejects an unknown scenario', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->from(route('components.data-mutation'))
        ->post(route('components.data-mutation.users.store'), ['scenario' => 'slow']);

    $response->assertSessionHasErrors(['scenario' => 'The selected scenario is invalid.']);
});

test('store user requires a name, email, and password', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->from(route('components.data-mutation'))
        ->post(route('components.data-mutation.users.store'), []);

    $response->assertRedirect(route('components.data-mutation'))
        ->assertSessionHasErrors([
            'name'     => 'The name field is required.',
            'email'    => 'The email field is required.',
            'password' => 'The password field is required.',
        ])
        ->assertInertiaFlashMissing('createdUser');
});

test('store user rejects an email that belongs to an existing user', function (): void {
    $superadmin = User::factory()->create(['email' => 'taken@example.com']);
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->from(route('components.data-mutation'))
        ->post(route('components.data-mutation.users.store'), [
            'name'                  => 'Siti Rahma',
            'email'                 => 'taken@example.com',
            'password'              => validTestPassword(),
            'password_confirmation' => validTestPassword(),
        ]);

    $response->assertSessionHasErrors(['email' => 'The email has already been taken.']);
});

test('store user rejects a phone number with a leading zero', function (): void {
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->from(route('components.data-mutation'))
        ->post(route('components.data-mutation.users.store'), [
            'name'                  => 'Siti Rahma',
            'email'                 => 'siti@example.com',
            'password'              => validTestPassword(),
            'password_confirmation' => validTestPassword(),
            'country_code'          => '+62',
            'phone_number'          => '081234567890',
        ]);

    $response->assertSessionHasErrors(['phone_number' => 'The phone number field must not start with a 0.']);
});

test('store user requires a superadmin', function (): void {
    $user = User::factory()->create();

    $this->post(route('components.data-mutation.users.store'))->assertRedirect(route('login', absolute: false));
    $this->actingAs($user)->post(route('components.data-mutation.users.store'))->assertForbidden();
});

test('store user returns not found when component previews are disabled', function (): void {
    config(['app.component_previews' => false]);
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $this->actingAs($superadmin)->post(route('components.data-mutation.users.store'))->assertNotFound();
});

test('store user answers a precognitive request without running the simulated save', function (): void {
    Sleep::fake();
    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->withPrecognition()
        ->withHeader('Precognition-Validate-Only', 'name,email')
        ->post(route('components.data-mutation.users.store'), [
            'name'  => 'Siti Rahma',
            'email' => 'siti@example.com',
        ]);

    $response->assertSuccessfulPrecognition();
    Sleep::assertNeverSlept();
});

test('store user returns only the requested field errors for a precognitive request', function (): void {
    $superadmin = User::factory()->create(['email' => 'taken@example.com']);
    $superadmin->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($superadmin)
        ->withPrecognition()
        ->withHeader('Precognition-Validate-Only', 'email')
        ->postJson(route('components.data-mutation.users.store'), [
            'email' => 'taken@example.com',
        ]);

    $response->assertUnprocessable()
        ->assertHeader('Precognition', 'true')
        ->assertJsonValidationErrors(['email' => 'The email has already been taken.'])
        ->assertJsonMissingValidationErrors(['name', 'password']);
});

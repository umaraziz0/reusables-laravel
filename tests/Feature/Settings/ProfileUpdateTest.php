<?php

declare(strict_types=1);

use App\Models\User;

test('profile page is displayed', function (): void {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->get(route('profile.edit'));

    $response->assertOk();
});

test('profile information can be updated', function (): void {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name'  => 'Test User',
            'email' => 'test@example.com',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Test User')
        ->and($user->email)->toBe('test@example.com')
        ->and($user->email_verified_at)->toBeNull();
});

test('a name that nobody has is refused', function (): void {
    $user = User::factory()->create(['name' => 'Siti Rahma']);

    $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name'  => '=1+1',
            'email' => $user->email,
        ])
        ->assertSessionHasErrors('name');

    expect($user->refresh()->name)->toBe('Siti Rahma');
});

test('email verification status is unchanged when the email address is unchanged', function (): void {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name'  => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('email addresses that are likely typos or lookalikes are rejected', function (string $email): void {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name'  => 'Test User',
            'email' => $email,
        ])
        ->assertSessionHasErrors(['email' => 'The email field must be a valid email address.']);

    expect($user->refresh()->email)->not->toBe($email);
})->with([
    'domain without a top-level domain' => ['user@gmail'],
    'Cyrillic lookalike letter'         => ["p\u{0430}ypal@example.com"],
]);

test('email addresses with an internationalized domain are accepted', function (): void {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->patch(route('profile.update'), [
            'name'  => 'Test User',
            'email' => 'user@münchen.de',
        ])
        ->assertSessionHasNoErrors();

    expect($user->refresh()->email)->toBe('user@münchen.de');
});

test('user can delete their account', function (): void {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'placeholder',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'));

    $this->assertGuest();
    $this->assertSoftDeleted($user);
});

test('deleting the account clears the inertia history', function (): void {
    $user = User::factory()->create();

    $page = $this->actingAs($user)
        ->followingRedirects()
        ->delete(route('profile.destroy'), ['password' => 'placeholder'])
        ->viewData('page');

    expect($page['clearHistory'] ?? false)->toBeTrue();
});

test('correct password must be provided to delete account', function (): void {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('profile.edit'))
        ->delete(route('profile.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect(route('profile.edit'));

    $this->assertNotSoftDeleted($user);
});

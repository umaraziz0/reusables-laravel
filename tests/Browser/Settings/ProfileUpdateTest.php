<?php

declare(strict_types=1);

use App\Models\User;

test('saving the profile follows the redirect and shows the flash toast', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user);

    visit(route('profile.edit', absolute: false))
        ->type('name', 'Renamed User')
        ->press('Save')
        ->assertSee('Profile updated.')
        ->assertNoJavaScriptErrors();

    expect($user->refresh()->name)->toBe('Renamed User');
});

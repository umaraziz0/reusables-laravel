<?php

declare(strict_types=1);

use App\Models\User;
use PragmaRX\Google2FA\Google2FA;

test('changing the password during 2FA setup starts the setup over', function (): void {
    $this->actingAs(User::factory()->create());
    $this->withSession(['auth.password_confirmed_at' => time()]);

    // The server drops the unfinished setup on a page load from a later second.
    $page = visit(route('security.edit'))
        ->click('Enable 2FA')
        ->assertPresent('[aria-label="Manual setup key"]')
        ->wait(1)
        ->click('[role=dialog] [aria-label="Close"]')
        ->assertSee('Continue setup');

    $page->type('current_password', 'placeholder')
        ->type('password', validTestPassword())
        ->type('password_confirmation', validTestPassword())
        ->click('[data-test=update-password-button]')
        ->assertSee('Password updated.')
        ->assertSee('Enable 2FA')
        ->assertDontSee('Continue setup')
        ->assertNoJavaScriptErrors();
});

test('turning 2FA off and on again shows the new recovery codes', function (): void {
    $user    = User::factory()->withTwoFactor()->create();
    $oldCode = $user->recoveryCodes()[0];
    $this->actingAs($user);
    $this->withSession(['auth.password_confirmed_at' => time()]);

    $page = visit(route('security.edit'))
        ->click('View Recovery Codes')
        ->assertSee($oldCode)
        ->click('Disable 2FA')
        ->click('Enable 2FA')
        ->click('[role=dialog] >> text=Continue')
        ->assertSee('Verify authentication code');

    $secret = decrypt($user->refresh()->two_factor_secret);

    $page->type('#otp', resolve(Google2FA::class)->getCurrentOtp($secret))
        ->click('[role=dialog] >> text=Confirm')
        ->click('View Recovery Codes')
        ->assertSee($user->refresh()->recoveryCodes()[0])
        ->assertDontSee($oldCode)
        ->assertNoJavaScriptErrors();
});

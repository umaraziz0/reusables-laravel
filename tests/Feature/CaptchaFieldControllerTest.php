<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Spatie\Permission\Models\Role as RoleModel;

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

beforeEach(function (): void {
    RoleModel::query()->firstOrCreate(
        ['name' => Role::SUPERADMIN->value, 'guard_name' => 'web'],
    );
    Config::set('services.turnstile.secret_key', 'test-secret-key');

    $superadmin = User::factory()->create();
    $superadmin->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($superadmin)->from(route('components.form.captcha-field'));
});

test('a message with a passing captcha is accepted', function (): void {
    Http::fake([SITEVERIFY_URL => Http::response(['success' => true])]);

    $response = $this->post(route('components.form.captcha-field.store'), [
        'name'    => 'Ada Lovelace',
        'message' => 'Hello there.',
        'captcha' => 'passing-token',
    ]);

    $response->assertRedirect(route('components.form.captcha-field'))
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast.type', 'success')
        ->assertInertiaFlash('toast.message', 'Message sent.');
    Http::assertSent(fn (Request $request): bool => $request->url() === SITEVERIFY_URL
        && $request['secret'] === 'test-secret-key'
        && $request['response'] === 'passing-token');
});

test('a message is rejected with a captcha error when Turnstile rejects the token', function (array $input): void {
    Http::fake([SITEVERIFY_URL => Http::response(['success' => false, 'error-codes' => ['invalid-input-response']])]);

    $response = $this->post(route('components.form.captcha-field.store'), [
        'name'    => 'Ada Lovelace',
        'message' => 'Hello there.',
        ...$input,
    ]);

    $response->assertRedirect(route('components.form.captcha-field'))
        ->assertSessionHasErrors(['captcha' => 'The captcha verification failed. Please try again.'])
        ->assertInertiaFlashMissing('toast');
})->with([
    'rejected token' => [['captcha' => 'failing-token']],
    'missing token'  => [[]],
]);

test('the captcha is not checked while other fields are invalid, so the token stays unspent', function (): void {
    Http::fake();

    $response = $this->post(route('components.form.captcha-field.store'), [
        'name'    => 'Ada Lovelace',
        'captcha' => 'unspent-token',
    ]);

    $response->assertSessionHasErrors(['message' => 'The message field is required.'])
        ->assertSessionDoesntHaveErrors('captcha');
    Http::assertNothingSent();
});

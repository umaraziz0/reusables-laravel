<?php

declare(strict_types=1);

use App\Actions\Auth\ValidateCaptcha;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Validator as ValidatorInstance;

/**
 * Runs the action on a validator whose only data is the given captcha, the way a form request's `after()` hook does.
 */
function validateCaptcha(mixed $captcha): ValidatorInstance
{
    $validator = Validator::make(['captcha' => $captcha], []);

    resolve(ValidateCaptcha::class)->handle($validator);

    return $validator;
}

beforeEach(function (): void {
    Config::set('services.turnstile.secret_key', 'test-secret-key');
});

test('accepts the captcha when Cloudflare Turnstile returns success', function (): void {
    Log::shouldReceive('log')->never();

    Http::fake([
        'challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response(['success' => true], 200),
    ]);

    expect(validateCaptcha('valid-token')->errors()->has('captcha'))->toBeFalse();
});

test('rejects the captcha without calling Cloudflare when it is not a non-empty string', function (mixed $captcha): void {
    Log::shouldReceive('log')->never();

    Http::fake([
        'challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response(['success' => true], 200),
    ]);

    expect(validateCaptcha($captcha)->errors()->get('captcha'))->toBe(['The captcha verification failed. Please try again.']);

    Http::assertNothingSent();
})->with([
    'empty string' => [''],
    'null'         => [null],
    'non-string'   => [['nested']],
]);

test('rejects the captcha and logs an error when the Cloudflare Turnstile request fails to connect', function (): void {
    Log::shouldReceive('log')
        ->once()
        ->withArgs(fn (string $level, string $message, array $context): bool => $level === 'error'
            && $message === 'External - Validate Turnstile - connection failed'
            && ($context['context']['captchaUrl'] ?? '') === 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
            && array_key_exists('exception_message', $context));

    Http::fake([
        'challenges.cloudflare.com/turnstile/v0/siteverify' => Http::failedConnection(),
    ]);

    expect(validateCaptcha('valid-token')->errors()->has('captcha'))->toBeTrue();
});

test('rejects the captcha and logs an error when Cloudflare Turnstile returns success false', function (): void {
    Log::shouldReceive('log')
        ->once()
        ->withArgs(fn (string $level, string $message, array $context): bool => $level === 'error'
            && $message === 'External - Validate Turnstile - verification failed'
            && ($context['captchaUrl'] ?? '') === 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
            && ($context['response'] ?? null) === ['success' => false]);

    Http::fake([
        'challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response(['success' => false], 200),
    ]);

    expect(validateCaptcha('invalid-token')->errors()->has('captcha'))->toBeTrue();
});

test('rejects the captcha and logs an error when the Cloudflare Turnstile response has no success key', function (): void {
    Log::shouldReceive('log')
        ->once()
        ->withArgs(fn (string $level, string $message, array $context): bool => $level === 'error'
            && $message === 'External - Validate Turnstile - verification failed'
            && ($context['captchaUrl'] ?? '') === 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
            && ($context['response'] ?? null) === []);

    Http::fake([
        'challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response([], 200),
    ]);

    expect(validateCaptcha('token')->errors()->has('captcha'))->toBeTrue();
});

test('sends the secret and token to Cloudflare Turnstile', function (): void {
    Log::shouldReceive('log')->never();

    Http::fake([
        'challenges.cloudflare.com/turnstile/v0/siteverify' => Http::response(['success' => true], 200),
    ]);

    validateCaptcha('test-response-token');

    Http::assertSent(function ($request): bool {
        $body = $request->data();

        return $request->url() === 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
            && $body['secret'] === 'test-secret-key'
            && $body['response'] === 'test-response-token';
    });
});

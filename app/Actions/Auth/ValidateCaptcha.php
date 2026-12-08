<?php

declare(strict_types=1);

namespace App\Actions\Auth;

use App\Actions\Logging\LogException;
use App\Actions\Logging\WriteLog;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\Validator;

/**
 * Checks the Cloudflare Turnstile token a form posts as `captcha`, with
 * Cloudflare's siteverify API. Return it from a `FormRequest`'s `after()` hook:
 * `public function after(ValidateCaptcha $validateCaptcha): array
 * { return [$validateCaptcha->handle(...)]; }`.
 *
 * It runs after the validation rules and only when they all pass. Turnstile
 * tokens are single use, so checking the token on a submit that fails anyway
 * would spend it and force a new challenge. Precognitive requests skip the
 * check for the same reason.
 */
class ValidateCaptcha
{
    public function __construct(
        private readonly WriteLog $writeLog,
        private readonly LogException $logException,
    ) {}

    /**
     * Add a `captcha` error when the other fields pass but Turnstile rejects the token.
     */
    public function handle(Validator $validator): void
    {
        if (request()->isPrecognitive() || $validator->errors()->isNotEmpty()) {
            return;
        }

        if (! $this->isAcceptedByTurnstile($validator->getData()['captcha'] ?? null)) {
            $validator->errors()->add('captcha', __('validation.captcha'));
        }
    }

    private function isAcceptedByTurnstile(mixed $captcha): bool
    {
        if (! is_string($captcha) || $captcha === '') {
            return false;
        }

        $captchaUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

        $request = [
            'secret'   => Config::string('services.turnstile.secret_key'),
            'response' => $captcha,
        ];

        try {
            $response = Http::asForm()
                ->timeout(5)
                ->connectTimeout(3)
                ->post($captchaUrl, $request)
                ->json();
        } catch (ConnectionException $exception) {
            $this->logException->handle(
                module: 'External',
                action: 'Validate Turnstile',
                message: 'connection failed',
                exception: $exception,
                additionalContext: [
                    'captchaUrl' => $captchaUrl,
                ],
            );

            return false;
        }

        if (! data_get($response, 'success')) {
            $this->writeLog->handle(
                level: 'error',
                module: 'External',
                action: 'Validate Turnstile',
                message: 'verification failed',
                context: [
                    'captchaUrl' => $captchaUrl,
                    'response'   => $response,
                ],
            );

            return false;
        }

        return true;
    }
}

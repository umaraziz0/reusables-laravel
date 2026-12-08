<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Actions\Auth\ValidateCaptcha;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreCaptchaFieldRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name'    => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:1000'],
        ];
    }

    /**
     * Get the hooks that run after the validation rules. `ValidateCaptcha`
     * checks the Turnstile token only once the rules above pass.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(ValidateCaptcha $validateCaptcha): array
    {
        return [$validateCaptcha->handle(...)];
    }
}

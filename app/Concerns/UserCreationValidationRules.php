<?php

declare(strict_types=1);

namespace App\Concerns;

use App\Actions\Fields\NormalizeEmail;
use App\Actions\Fields\NormalizeName;
use App\Rules\ValidDialCode;
use App\Rules\ValidIndonesianPhoneNumber;
use App\Rules\ValidName;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Input normalization and validation rules shared by every form request that
 * creates a user. Mix it into a `FormRequest`.
 */
trait UserCreationValidationRules
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Get the validation rules used to create a user.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    protected function userCreationRules(): array
    {
        return [
            'name'         => [...$this->nameRules(), new ValidName],
            'email'        => $this->emailRules(),
            'password'     => $this->passwordRules(),
            'country_code' => ['nullable', 'string', new ValidDialCode],
            'phone_number' => ['nullable', 'string', new ValidIndonesianPhoneNumber],
        ];
    }

    /**
     * Normalize the submitted name and email before they are validated.
     */
    protected function normalizeUserIdentity(): void
    {
        $normalizedInput = [];

        $name = $this->input('name');

        if (is_string($name)) {
            $normalizedInput['name'] = resolve(NormalizeName::class)->handle($name);
        }

        $email = $this->input('email');

        if (is_string($email)) {
            $normalizedInput['email'] = resolve(NormalizeEmail::class)->handle($email);
        }

        $this->merge($normalizedInput);
    }
}

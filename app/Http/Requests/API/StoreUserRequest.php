<?php

declare(strict_types=1);

namespace App\Http\Requests\API;

use App\Actions\Logging\RedactSensitiveData;
use App\Actions\Logging\WriteLog;
use App\Concerns\UserCreationValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Override;

class StoreUserRequest extends FormRequest
{
    use UserCreationValidationRules;

    /**
     * Prepare the request data for validation.
     */
    #[Override]
    protected function prepareForValidation(): void
    {
        $this->normalizeUserIdentity();
    }

    /**
     * Handle a failed validation attempt.
     */
    #[Override]
    protected function failedValidation(Validator $validator): void
    {
        $failedFields = array_keys($validator->errors()->messages());

        $redactedRequest = collect($this->validationData())
            ->except($failedFields)
            ->except(['password', 'password_confirmation'])
            ->map(static fn (mixed $value, string $key): mixed => match ($key) {
                'name'         => RedactSensitiveData::redactName((string) $value),
                'email'        => RedactSensitiveData::redactEmail((string) $value),
                'phone_number' => RedactSensitiveData::redactPhone((string) $value),
                default        => $value,
            })
            ->toArray();

        resolve(WriteLog::class)->handle(
            level: 'error',
            module: 'API',
            action: 'Create User',
            message: 'validation failed',
            context: [
                'errors'  => $validator->errors()->toArray(),
                'request' => $redactedRequest,
            ],
        );

        parent::failedValidation($validator);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->userCreationRules();
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Concerns\UserCreationValidationRules;
use App\Enums\DataMutationScenario;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

/**
 * The simulated sign-up of the data mutation preview: the user's details,
 * validated like a real sign-up, and which outcome the simulated save has.
 */
class DataMutationRequest extends FormRequest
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
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'scenario' => ['sometimes', Rule::enum(DataMutationScenario::class)],
            ...$this->userCreationRules(),
        ];
    }

    /**
     * The outcome the data mutation preview asked for. Defaults to `success`.
     */
    public function scenario(): DataMutationScenario
    {
        return $this->enum('scenario', DataMutationScenario::class) ?? DataMutationScenario::SUCCESS;
    }
}

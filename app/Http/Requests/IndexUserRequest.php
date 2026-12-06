<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\DataFetchingScenario;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexUserRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'scenario' => ['sometimes', Rule::enum(DataFetchingScenario::class)],
            'page'     => ['sometimes', 'integer', 'min:1'],
        ];
    }

    /**
     * The response the data fetching preview asked for. Defaults to `success`.
     */
    public function scenario(): DataFetchingScenario
    {
        return $this->enum('scenario', DataFetchingScenario::class) ?? DataFetchingScenario::SUCCESS;
    }

    /**
     * The requested page. Defaults to the first page.
     */
    public function page(): int
    {
        return $this->integer('page', 1);
    }
}

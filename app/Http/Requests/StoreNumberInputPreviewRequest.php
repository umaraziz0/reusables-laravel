<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Override;

/**
 * The number input preview's ticket booking. Only the server knows how many
 * tickets are left, so the page can show a server error through Field.
 */
class StoreNumberInputPreviewRequest extends FormRequest
{
    public const int TICKETS_LEFT = 4;

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'tickets' => ['required', 'integer', 'min:1', 'max:' . self::TICKETS_LEFT],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    #[Override]
    public function messages(): array
    {
        return [
            'tickets.max' => __('Only :max tickets are left.', ['max' => self::TICKETS_LEFT]),
        ];
    }
}

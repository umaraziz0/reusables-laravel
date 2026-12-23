<?php

declare(strict_types=1);

namespace App\Concerns;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;

trait ProfileValidationRules
{
    /**
     * People type an apostrophe in several ways, such as in "Nur'aini" and "‘Aisyah".
     */
    private const string APOSTROPHES = '\'’‘`';

    /**
     * A person's name in any alphabet, also with initials and titles, such as "Muh. Rizky, S.Kom".
     * It can't start with a character that makes a spreadsheet read it as a formula.
     */
    private const string NAME_PATTERN = '/\A(?=.*\p{L})[\p{L}' . self::APOSTROPHES . '][\p{L}\p{M}' . self::APOSTROPHES . ' .,-]*\z/u';

    /**
     * Get the validation rules used to validate user profiles.
     *
     * @return array<string, array<int, Unique|ValidationRule|array<mixed>|string>>
     */
    protected function profileRules(?int $userId = null): array
    {
        return [
            'name'  => $this->nameRules(),
            'email' => $this->emailRules($userId),
        ];
    }

    /**
     * Get the validation rules used to validate user names.
     *
     * @return list<string>
     */
    protected function nameRules(): array
    {
        return ['required', 'string', 'max:255', 'regex:' . self::NAME_PATTERN];
    }

    /**
     * Get the validation rules used to validate user emails.
     *
     * @return array<int, Unique|ValidationRule|array<mixed>|string>
     */
    protected function emailRules(?int $userId = null): array
    {
        return [
            'required',
            'string',
            'lowercase',
            'email:strict,spoof',
            'max:255',
            $userId === null
                ? Rule::unique(User::class)
                : Rule::unique(User::class)->ignore($userId),
        ];
    }
}

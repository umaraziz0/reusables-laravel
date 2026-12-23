<?php

declare(strict_types=1);

use App\Concerns\ProfileValidationRules;
use Illuminate\Support\Facades\Validator;

function validateName(mixed $name): Illuminate\Validation\Validator
{
    $rules = new class
    {
        use ProfileValidationRules {
            nameRules as public;
        }
    };

    return Validator::make(
        ['name' => $name],
        ['name' => $rules->nameRules()],
    );
}

test('passes for names people have, also with titles, initials and typed apostrophes', function (string $name): void {
    $validator = validateName($name);

    expect($validator->passes())->toBeTrue();
})->with([
    'single word'           => ['John'],
    'multiple words'        => ['Mary Jane'],
    'unicode letter'        => ['José'],
    'combining mark'        => ["Jose\u{0301}"],
    'apostrophe'            => ["O'Brien"],
    'curly apostrophe'      => ['D’Angelo'],
    'hyphen'                => ['Mary-Jane'],
    'apostrophe and hyphen' => ["O'Connor-Smith"],
    'abbreviation'          => ['Muh. Rizky'],
    'title after a comma'   => ['Budi, S.Kom'],
    'opening apostrophe'    => ['D‘Angelo'],
    'backtick'              => ['Siti `Aisyah'],
    'apostrophe at start'   => ["'Aisyah"],
    'not in latin letters'  => ['王伟'],
]);

test('fails when value contains invalid characters', function (mixed $name): void {
    $validator = validateName($name);

    expect($validator->fails())->toBeTrue();
})->with([
    'letters and digits' => ['John2'],
    'no letters'         => ["'."],
    'hyphen at start'    => ['-Budi'],
    'period at start'    => ['.Budi'],
    'formula'            => ['=HYPERLINK("https://example.com")'],
    'slash'              => ['Budi/Andi'],
    'emoji'              => ['Budi 😀'],
    'line break at end'  => ["Budi\n"],
    'non-string value'   => [123],
]);

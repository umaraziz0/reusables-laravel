<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Tests\Feature\Console\Fixtures\UserWithMutators;

beforeEach(function (): void {
    $this->docblockPath = storage_path('framework/testing/ide-helper-models-' . Str::random(8) . '.php');
    File::ensureDirectoryExists(dirname($this->docblockPath));
});

afterEach(function (): void {
    File::delete($this->docblockPath);
});

it('documents what reading a cast attribute returns', function (string $attribute, string $type): void {
    $exitCode = Artisan::call('ide-helper:models', [
        'model'      => [UserWithMutators::class],
        '--nowrite'  => true,
        '--filename' => $this->docblockPath,
    ]);

    expect($exitCode)->toBe(0)
        ->and(File::get($this->docblockPath))->toMatch('/@property ' . preg_quote($type, '/') . ' \$' . $attribute . '\b/');
})->with([
    'only a mutator: the type of the cast'       => ['email_verified_at', '\Carbon\CarbonImmutable|null'],
    'an accessor: the type the accessor returns' => ['two_factor_confirmed_at', 'int'],
]);

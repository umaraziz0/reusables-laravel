<?php

declare(strict_types=1);

use Illuminate\Support\Facades\File;

/**
 * composer.lock's content hash covers composer.json's version, so a release
 * bump without a lock update leaves every fresh clone with an outdated lock.
 * Changesets bumps only package.json, so composer.json must not carry one.
 */
test('composer.json has no version for releases to bump', function (): void {
    expect(File::json(base_path('composer.json')))->not->toHaveKey('version');
});

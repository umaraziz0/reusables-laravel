<?php

declare(strict_types=1);

use App\Providers\HorizonServiceProvider;
use Laravel\Horizon\Horizon;

beforeEach(function (): void {
    Horizon::$email = '';
});

afterEach(function (): void {
    Horizon::$email = '';
});

test('horizon mails its notifications to the developer email', function (): void {
    config(['app.dev_email' => 'dev@example.com']);

    new HorizonServiceProvider(app())->boot();

    expect(Horizon::$email)->toBe('dev@example.com');
});

test('horizon mails no notifications when the developer email is empty', function (): void {
    config(['app.dev_email' => '']);

    new HorizonServiceProvider(app())->boot();

    expect(Horizon::$email)->toBeEmpty();
});

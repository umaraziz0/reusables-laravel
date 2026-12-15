<?php

declare(strict_types=1);

use App\Models\User;

beforeEach(function (): void {
    $this->privateApiUser = authenticatePrivateApi();
});

test('returns paginated users with correct resource structure', function (): void {
    $this->travelTo('2026-01-02 03:04:05');

    $users = User::factory()->count(15)->create();

    $response = $this->getJson(route('api.users.index.paginated'));

    $response->assertJsonCount(10, 'data');
    $response->assertJsonPath('meta.per_page', 10);
    $response->assertJsonPath('meta.total', 16);
    $response->assertJsonPath('meta.current_page', 1);

    $firstUser = $users->first();

    $response->assertJsonFragment([
        'uuid'       => $firstUser->uuid,
        'name'       => $firstUser->name,
        'email'      => $firstUser->email,
        'created_at' => '2026-01-02 03:04:05',
    ]);

    $data = $response->json('data.0');
    expect($data)->not->toHaveKeys(['password', 'remember_token', 'two_factor_secret', 'two_factor_recovery_codes']);
});

test('returns page two when the page query parameter is two', function (): void {
    $users = User::factory()->count(10)->create();

    $response = $this->getJson(route('api.users.index.paginated', ['page' => 2]));

    $response
        ->assertOk()
        ->assertJson([
            'success' => true,
            'message' => 'Users retrieved successfully',
            'data'    => [[
                'uuid'  => $users->last()->uuid,
                'name'  => $users->last()->name,
                'email' => $users->last()->email,
            ]],
            'meta' => [
                'current_page' => 2,
                'per_page'     => 10,
                'total'        => 11,
            ],
        ])
        ->assertJsonCount(1, 'data');
});

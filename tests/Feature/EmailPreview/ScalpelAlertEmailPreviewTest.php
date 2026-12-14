<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

it('renders each state of the scalpel alert email', function (?string $state, string $expectedText): void {
    RoleModel::query()->firstOrCreate(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);

    $response = $this->actingAs($user)->get(route('emails.scalpel-alert', ['state' => $state]));

    $response->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8')->assertSeeHtml($expectedText);
})->with([
    'alert'      => [null, '…and 5 more.'],
    'incomplete' => ['incomplete', 'so some files were not checked'],
    'resolved'   => ['resolved', 'found nothing at HIGH or above'],
]);

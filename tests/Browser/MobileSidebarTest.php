<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('the mobile sidebar closes after navigating from a link in it', function (string $from, string $linkText, string $to): void {
    visit(route($from, absolute: false))
        ->resize(390, 844)
        ->click('[data-sidebar="trigger"]')
        ->assertVisible('[data-mobile="true"]')
        ->click("[data-mobile=\"true\"] a:has-text(\"{$linkText}\")")
        ->assertPathIs(route($to, absolute: false))
        ->assertMissing('[data-mobile="true"]')
        ->assertNoJavaScriptErrors();
})->with([
    'components sidebar' => ['components.buttons', 'Badges', 'components.badges'],
    'app sidebar'        => ['profile.edit', 'Dashboard', 'dashboard'],
]);

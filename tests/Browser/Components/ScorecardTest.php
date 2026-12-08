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

test('scorecards show their title and formatted number', function (): void {
    visit(route('components.scorecard', absolute: false))
        ->assertSee('Total users')
        ->assertSee('12,480')
        ->assertSee('$48,215.50')
        ->assertSee('18.4%')
        ->assertSee('1.2M')
        ->assertNoJavaScriptErrors();
});

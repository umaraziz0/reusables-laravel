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
    User::factory()->count(11)->create();
});

test('the deferred widgets load after the page and the next page replaces the first', function (): void {
    visit(route('components.data-fetching', absolute: false))
        ->assertSee('Data Fetching')
        ->assertSeeIn('[aria-labelledby=stats-heading] [data-slot=scorecard-value] >> nth=0', '12')
        ->assertSee('Showing 1–10 of 12')
        ->click('[data-slot=pagination] >> text=2')
        ->assertSee('Showing 11–12 of 12')
        ->assertQueryStringHas('page', '2')
        ->assertNoJavaScriptErrors();
});

test('a failing users widget is rescued while the rest of the page loads', function (): void {
    visit(route('components.data-fetching', absolute: false))
        ->assertSee('Showing 1–10 of 12')
        ->click('Server error')
        ->assertSee('Users could not be loaded')
        ->assertSeeIn('[aria-labelledby=stats-heading] [data-slot=scorecard-value] >> nth=0', '12')
        ->click('Empty')
        ->assertSee('No users found.')
        ->assertNoJavaScriptErrors();
});

test('the latest sign-ups load once scrolled into view', function (): void {
    $page = visit(route('components.buttons', absolute: false))
        ->resize(1440, 600)
        ->navigate(route('components.data-fetching', absolute: false))
        ->assertSee('Showing 1–10 of 12')
        ->assertNotPresent('[data-test=latest-users]');

    $page->script("document.getElementById('latest-users-heading').scrollIntoView()");

    $page->assertPresent('[data-test=latest-users]')
        ->assertNoJavaScriptErrors();
});

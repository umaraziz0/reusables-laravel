<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

/**
 * Presses the terms label element itself, because a click at its centre lands on the link.
 */
const PRESS_TERMS_LABEL_SCRIPT = <<<'JS'
    document.querySelector('label[for="accept_terms"]').click()
    JS;

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('checkbox field follows a link in its label without toggling the box', function (): void {
    $page = visit(route('components.form.checkbox-field', absolute: false));

    $page->script(PRESS_TERMS_LABEL_SCRIPT);

    $page->assertAttribute('#accept_terms', 'aria-checked', 'true')
        ->click('label[for="accept_terms"] a')
        ->assertAttribute('#accept_terms', 'aria-checked', 'true')
        ->assertNoJavaScriptErrors();

    expect($page->url())->toEndWith('#terms-of-service');
});

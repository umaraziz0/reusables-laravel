<?php

declare(strict_types=1);

use App\Enums\Role;
use App\Models\User;
use Spatie\Permission\Models\Role as RoleModel;

/**
 * Builds a selector for the tab with the given label inside the named tab list.
 */
function tabsPreviewTabSelector(string $listLabel, string $tabLabel): string
{
    return "[role=\"tablist\"][aria-label=\"{$listLabel}\"] [role=\"tab\"]:has-text(\"{$tabLabel}\")";
}

beforeEach(function (): void {
    RoleModel::query()->create(['name' => Role::SUPERADMIN->value, 'guard_name' => 'web']);
    $user = User::factory()->create();
    $user->assignRole(Role::SUPERADMIN->value);
    $this->actingAs($user);
});

test('right arrow selects the next tab and shows its panel', function (): void {
    visit(route('components.tabs', absolute: false))
        ->keys(tabsPreviewTabSelector('Account settings', 'Account'), 'ArrowRight')
        ->assertAttribute(tabsPreviewTabSelector('Account settings', 'Password'), 'aria-selected', 'true')
        ->assertAttribute(tabsPreviewTabSelector('Account settings', 'Account'), 'aria-selected', 'false')
        ->assertSee('Change your password')
        ->assertNoJavaScriptErrors();
});

test('down arrow selects the next tab in a vertical list', function (): void {
    visit(route('components.tabs', absolute: false))
        ->keys(tabsPreviewTabSelector('Preferences', 'General'), 'ArrowDown')
        ->assertAttribute(tabsPreviewTabSelector('Preferences', 'Security'), 'aria-selected', 'true')
        ->assertSee('Manage passkeys, signed-in sessions and recovery codes.')
        ->assertNoJavaScriptErrors();
});

test('manual activation moves focus with arrows and selects with enter', function (): void {
    $page = visit(route('components.tabs', absolute: false))
        ->keys(tabsPreviewTabSelector('Snippet', 'Preview'), 'ArrowRight')
        ->assertAttribute(tabsPreviewTabSelector('Snippet', 'Preview'), 'aria-selected', 'true')
        ->assertAttribute(tabsPreviewTabSelector('Snippet', 'Code'), 'aria-selected', 'false');

    expect($page->script('document.activeElement.textContent.trim()'))->toBe('Code');

    $page->keys(tabsPreviewTabSelector('Snippet', 'Code'), 'Enter')
        ->assertAttribute(tabsPreviewTabSelector('Snippet', 'Code'), 'aria-selected', 'true')
        ->assertNoJavaScriptErrors();
});

test('arrow keys focus a disabled tab without selecting it', function (): void {
    $page = visit(route('components.tabs', absolute: false))
        ->keys(tabsPreviewTabSelector('Dashboard', 'Analytics'), 'ArrowRight')
        ->assertAttribute(tabsPreviewTabSelector('Dashboard', 'Reports'), 'aria-selected', 'false')
        ->assertAttribute(tabsPreviewTabSelector('Dashboard', 'Overview'), 'aria-selected', 'true');

    expect($page->script('document.activeElement.textContent.trim()'))->toBe('Reports');

    $page->assertNoJavaScriptErrors();
});

test('a controller selects a tab from outside the list and reports the reason', function (): void {
    visit(route('components.tabs', absolute: false))
        ->click('Show sent mail')
        ->assertAttribute(tabsPreviewTabSelector('Mailbox', 'Sent'), 'aria-selected', 'true')
        ->assertSee('Current value: sent')
        ->assertSee('Last change: imperative')
        ->click(tabsPreviewTabSelector('Mailbox', 'Drafts'))
        ->assertSee('Current value: drafts')
        ->assertSee('Last change: item-press')
        ->assertNoJavaScriptErrors();
});

test('an overflowing tab list scrolls the selected tab into view on mobile', function (): void {
    $page = visit(route('components.tabs', absolute: false))
        ->resize(390, 844)
        ->keys(tabsPreviewTabSelector('Workspace', 'Overview'), 'End')
        ->wait(0.5)
        ->assertAttribute(tabsPreviewTabSelector('Workspace', 'API keys'), 'aria-selected', 'true');

    $layout = $page->script(<<<'JS'
        (() => {
            const list = document.querySelector('[role="tablist"][aria-label="Workspace"]');
            const tab = list.querySelector('[role="tab"][aria-selected="true"]').getBoundingClientRect();
            const indicator = list.querySelector('[data-slot="tabs-indicator"]').getBoundingClientRect();
            const box = list.getBoundingClientRect();

            return {
                listScrolls: list.scrollWidth > list.clientWidth && list.scrollLeft > 0,
                tabInView: tab.left >= box.left && tab.right <= box.right + 1,
                indicatorOnTab: Math.abs(indicator.left - tab.left) < 1 && Math.abs(indicator.width - tab.width) < 1,
                pageOverflow: document.documentElement.scrollWidth - innerWidth,
            };
        })()
        JS);

    expect($layout)->toBe([
        'listScrolls'    => true,
        'tabInView'      => true,
        'indicatorOnTab' => true,
        'pageOverflow'   => 0,
    ]);

    $page->assertNoJavaScriptErrors();
});

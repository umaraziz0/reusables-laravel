<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('enter opens the popover and moves focus inside it', function (): void {
    $page = visit(route('components.popover', absolute: false))
        ->keys('button:has-text("Share")', 'Enter')
        ->assertVisible('[role="dialog"]:has-text("Share this document")');

    expect($page->script('document.activeElement.value'))->toBe('acme.app/d/q3-roadmap');

    $page->assertNoJavaScriptErrors();
});

test('escape closes the popover and returns focus to the trigger', function (): void {
    $page = visit(route('components.popover', absolute: false))
        ->keys('button:has-text("Share")', 'Enter')
        ->assertVisible('[role="dialog"]:has-text("Share this document")')
        ->keys('[role="dialog"] input', 'Escape')
        ->assertMissing('[role="dialog"]:has-text("Share this document")');

    expect($page->script('document.activeElement.textContent.trim()'))->toBe('Share');

    $page->assertNoJavaScriptErrors();
});

test('tabbing past the last element closes a non-modal popover', function (): void {
    visit(route('components.popover', absolute: false))
        ->keys('button:has-text("Share")', 'Enter')
        ->keys('[role="dialog"] button:has-text("Copy link")', 'Tab')
        ->assertMissing('[role="dialog"]:has-text("Share this document")')
        ->assertNoJavaScriptErrors();
});

test('tab stays inside a modal popover', function (): void {
    $page = visit(route('components.popover', absolute: false))
        ->keys('button:text-is("Modal")', 'Enter')
        ->keys('[role="dialog"] button:has-text("Comment")', 'Tab')
        ->assertVisible('[role="dialog"]:has-text("Add a comment")');

    expect($page->script('document.activeElement.closest("[role=dialog]") !== null'))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('the keyboard shortcut toggles its popover', function (): void {
    visit(route('components.popover', absolute: false))
        ->keys('button:has-text("Add note")', 'ControlOrMeta+i')
        ->assertVisible('[role="dialog"]:has-text("Invite people")')
        ->keys('[role="dialog"] input[type="email"]', 'ControlOrMeta+i')
        ->assertMissing('[role="dialog"]:has-text("Invite people")')
        ->assertNoJavaScriptErrors();
});

test('escape keeps a popover with unsaved work open and asks to discard it', function (): void {
    visit(route('components.popover', absolute: false))
        ->keys('button:has-text("Add note")', 'Enter')
        ->type('[role="dialog"] textarea', 'Call the printer')
        ->keys('[role="dialog"] textarea', 'Escape')
        ->assertVisible('[role="dialog"]:has-text("Add a note")')
        ->assertSee('Discard your note?')
        ->assertNoJavaScriptErrors();
});

test('keep editing returns focus to the note', function (): void {
    $page = visit(route('components.popover', absolute: false))
        ->keys('button:has-text("Add note")', 'Enter')
        ->type('[role="dialog"] textarea', 'Call the printer')
        ->keys('[role="dialog"] textarea', 'Escape')
        ->keys('[role="dialog"] button:has-text("Keep editing")', 'Enter')
        ->assertDontSee('Discard your note?');

    expect($page->script('document.activeElement.tagName'))->toBe('TEXTAREA');

    $page->assertNoJavaScriptErrors();
});

test('initial focus starts on the button it names', function (): void {
    $page = visit(route('components.popover', absolute: false))
        ->keys('button:text-is("Publish")', 'Enter')
        ->assertVisible('[role="dialog"]:has-text("Publish changes?")');

    expect($page->script('document.activeElement.textContent.trim()'))->toBe('Publish');

    $page->assertNoJavaScriptErrors();
});

test('initial focus none leaves focus on the trigger', function (): void {
    $page = visit(route('components.popover', absolute: false))
        ->keys('button:text-is("Status")', 'Enter')
        ->assertVisible('[role="dialog"]:has-text("All systems normal")');

    expect($page->script('document.activeElement.textContent.trim()'))->toBe('Status');

    $page->assertNoJavaScriptErrors();
});

test('the arrow points at the trigger from the side the popover opens on', function (): void {
    $page = visit(route('components.popover', absolute: false))
        ->click('button:has(span.sr-only:text-is("Help (Top)"))')
        ->assertVisible('[role="dialog"] [data-slot="popover-arrow"][data-side="top"]');

    /** @var array{arrowPastPanel: float, tipToTrigger: float} $geometry */
    $geometry = $page->script(<<<'JS'
        (async () => {
            const dialog = document.querySelector('[role="dialog"][data-open]');
            await Promise.all(dialog.getAnimations().map((animation) => animation.finished));

            const arrow = dialog.querySelector('[data-slot="popover-arrow"]').getBoundingClientRect();
            const panel = dialog.getBoundingClientRect();
            const trigger = document.querySelector('button[aria-expanded="true"]').getBoundingClientRect();

            return { arrowPastPanel: arrow.bottom - panel.bottom, tipToTrigger: trigger.top - arrow.bottom };
        })()
        JS);

    expect($geometry['arrowPastPanel'])->toBeGreaterThan(5)
        ->and($geometry['tipToTrigger'])->toBeGreaterThanOrEqual(3)->toBeLessThanOrEqual(5);

    $page->assertNoJavaScriptErrors();
});

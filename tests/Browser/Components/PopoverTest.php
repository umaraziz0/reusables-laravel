<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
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

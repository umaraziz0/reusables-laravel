<?php

declare(strict_types=1);

/**
 * Builds a selector for the text input of the number input marked with the given `data-test`.
 */
function numberInputControl(string $test): string
{
    return "[data-test=\"{$test}\"] [data-slot=\"number-input-control\"]";
}

/**
 * Builds a selector for a step button of the number input marked with the given `data-test`.
 */
function numberInputButton(string $test, string $direction): string
{
    return "[data-test=\"{$test}\"] [data-slot=\"number-input-{$direction}\"]";
}

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
});

test('arrow keys step the value and stop at the minimum', function (): void {
    visit(route('components.number-input', absolute: false))
        ->keys(numberInputControl('quantity'), 'ArrowUp')
        ->assertValue(numberInputControl('quantity'), '2')
        ->keys(numberInputControl('quantity'), ['ArrowDown', 'ArrowDown'])
        ->assertValue(numberInputControl('quantity'), '1')
        ->assertAttribute(numberInputButton('quantity', 'decrement'), 'data-disabled', '')
        ->assertNoJavaScriptErrors();
});

test('the step buttons step the value', function (): void {
    visit(route('components.number-input', absolute: false))
        ->click(numberInputButton('quantity', 'increment'))
        ->click(numberInputButton('quantity', 'increment'))
        ->assertValue(numberInputControl('quantity'), '3')
        ->click(numberInputButton('quantity', 'decrement'))
        ->assertValue(numberInputControl('quantity'), '2')
        ->assertNoJavaScriptErrors();
});

test('a typed value above the maximum is clamped when enter commits it', function (): void {
    visit(route('components.number-input', absolute: false))
        ->fill(numberInputControl('guests'), '20')
        ->keys(numberInputControl('guests'), 'Enter')
        ->assertValue(numberInputControl('guests'), '8')
        ->assertAttribute(numberInputButton('guests', 'increment'), 'data-disabled', '')
        ->assertNoJavaScriptErrors();
});

test('shift steps by the large step and home and end jump to the bounds', function (): void {
    visit(route('components.number-input', absolute: false))
        ->keys(numberInputControl('hours'), 'Shift+ArrowUp')
        ->assertValue(numberInputControl('hours'), '2.5')
        ->keys(numberInputControl('hours'), 'End')
        ->assertValue(numberInputControl('hours'), '24')
        ->keys(numberInputControl('hours'), 'Home')
        ->assertValue(numberInputControl('hours'), '0')
        ->assertNoJavaScriptErrors();
});

test('a disabled number input cannot be focused or stepped', function (): void {
    visit(route('components.number-input', absolute: false))
        ->assertDisabled(numberInputControl('disabled'))
        ->assertDisabled(numberInputButton('disabled', 'increment'))
        ->assertDisabled(numberInputButton('disabled', 'decrement'))
        ->assertValue(numberInputControl('disabled'), '3')
        ->assertNoJavaScriptErrors();
});

test('a read-only number input takes focus but ignores arrow keys', function (): void {
    $page = visit(route('components.number-input', absolute: false))
        ->keys(numberInputControl('read-only'), 'ArrowUp')
        ->assertValue(numberInputControl('read-only'), '5');

    expect($page->script('document.activeElement.closest("[data-test=read-only]") !== null'))->toBeTrue();

    $page->assertNoJavaScriptErrors();
});

test('submitting an empty required number input shows the field error', function (): void {
    visit(route('components.number-input', absolute: false))
        ->click('[data-test="age-form"] button[type="submit"]')
        ->assertSee('Enter your age.')
        ->assertAttribute(numberInputControl('age'), 'aria-invalid', 'true')
        ->fill(numberInputControl('age'), '30')
        ->click('[data-test="age-form"] button[type="submit"]')
        ->assertDontSee('Enter your age.')
        ->assertSee('Age 30 accepted.')
        ->assertNoJavaScriptErrors();
});

test('a server validation error shows through the field until a valid booking is accepted', function (): void {
    visit(route('components.number-input', absolute: false))
        ->fill(numberInputControl('tickets'), '5')
        ->click('[data-test="booking-form"] button[type="submit"]')
        ->assertSee('Only 4 tickets are left.')
        ->assertAttribute(numberInputControl('tickets'), 'aria-invalid', 'true')
        ->fill(numberInputControl('tickets'), '3')
        ->click('[data-test="booking-form"] button[type="submit"]')
        ->assertSee('Booked 3 tickets.')
        ->assertDontSee('Only 4 tickets are left.')
        ->assertNoJavaScriptErrors();
});

test('the form submits plain numbers, including a field joined by its form prop, and reset restores the defaults', function (): void {
    visit(route('components.number-input', absolute: false))
        ->click(numberInputButton('order-quantity', 'increment'))
        ->click(numberInputButton('order-tip', 'increment'))
        ->assertValue(numberInputControl('order-tip'), '$5.00')
        ->click('[data-test="order-save"]')
        ->assertSee('Submitted quantity=3, tip=5, gift_cards=0')
        ->click('[data-test="order-reset"]')
        ->assertValue(numberInputControl('order-quantity'), '2')
        ->assertValue(numberInputControl('order-tip'), '$4.50')
        ->assertNoJavaScriptErrors();
});

test('a controller steps the value from outside the number input', function (): void {
    visit(route('components.number-input', absolute: false))
        ->click('Zoom in')
        ->assertValue(numberInputControl('zoom'), '200%')
        ->click('Actual size')
        ->assertValue(numberInputControl('zoom'), '100%')
        ->assertNoJavaScriptErrors();
});

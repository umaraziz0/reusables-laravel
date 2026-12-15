<?php

declare(strict_types=1);

/**
 * Builds a selector for the text input of the number input marked with the given `data-test`.
 */
function numberInputControl(string $test): string
{
    return "[data-test=\"{$test}\"] [data-slot=\"number-input-control\"]";
}

beforeEach(function (): void {
    $this->actingAs(createSuperadmin());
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

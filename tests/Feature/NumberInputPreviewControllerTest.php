<?php

declare(strict_types=1);

beforeEach(function (): void {
    $this->actingAs(createSuperadmin())->from(route('components.number-input'));
});

test('a booking within the seats left is accepted', function (): void {
    $response = $this->post(route('components.number-input.store'), ['tickets' => '3']);

    $response->assertRedirect(route('components.number-input'))
        ->assertSessionHasNoErrors()
        ->assertInertiaFlash('toast.type', 'success')
        ->assertInertiaFlash('toast.message', 'Booked 3 tickets.');
});

test('a booking is rejected with an error for the tickets field', function (string $tickets, string $message): void {
    $response = $this->post(route('components.number-input.store'), ['tickets' => $tickets]);

    $response->assertRedirect(route('components.number-input'))
        ->assertSessionHasErrors(['tickets' => $message])
        ->assertInertiaFlashMissing('toast');
})->with([
    'more than are left' => ['5', 'Only 4 tickets are left.'],
    'empty'              => ['', 'The tickets field is required.'],
    'a fraction'         => ['1.5', 'The tickets field must be an integer.'],
]);

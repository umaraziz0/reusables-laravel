---
'reusables-laravel': minor
---

Add a NumberInput component for quantities, prices and other numbers. It keeps a numeric value while it shows text formatted for a locale, such as `$4.50`, `15%` or `1.234,50 €`, and a form submits the plain number. ArrowUp and ArrowDown step the value, Shift and Page Up or Page Down take larger steps, Home and End jump to the bounds, and typed values are clamped to `min` and `max` when Enter or leaving the field commits them. It works inside Field, so a required error or an error from the server shows under it. A new Number Input page in the components sidebar shows bounds, steps, formats, locales, the mouse wheel, scrubbing, disabled and read-only states, validation, controlled and controller use, and forms.

The new NumberField form component wraps it with a label, description and error, like the other form fields, and `v-model` gives a number, or null when it is empty.

---
paths:
  - 'resources/js/**'
---

# TypeScript functions

- Define functions as `const` arrow functions: `const formatDate = (date: Date): string => …`, including exports and composables. Do not write `function` declarations or `function` expressions. Oxlint's `func-style` rule rejects declarations.
- The exception is a generator passed to Effect (`Effect.gen(function* () {…})`, `Effect.fn(...)(function* (…) {…})`), because arrow functions can't be generators.
- Arrow functions are not hoisted. Declare a helper above any code that calls it while the module or `<script setup>` runs, such as a top-level constant built from it. Calls from event handlers, `computed`, and other functions that run later can stay below.
- Use a concise body when the function only returns an expression: `(name: string): string => name.trim()`.

# Inertia + Vue

- IMPORTANT: Activate `inertia-vue-development` when working with Inertia Vue client-side patterns.

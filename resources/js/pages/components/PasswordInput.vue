<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { CheckIcon, XIcon } from '@lucide/vue';
import { computed, ref } from 'vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from '@/components/ui/password-input';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { passwordInput } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Password Input',
          href: passwordInput().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const PASSWORD_RULES = [
  {
    label: 'At least 8 characters',
    test: (password: string): boolean => password.length >= 8,
  },
  {
    label: 'A number',
    test: (password: string): boolean => /\d/.test(password),
  },
  {
    label: 'An uppercase and a lowercase letter',
    test: (password: string): boolean =>
      /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
];

// --- State --- //

const password = ref('');

const newPassword = ref('');

const submittedMessage = ref('');

// --- Computed --- //

const checkedRules = computed(() =>
  PASSWORD_RULES.map((rule) => ({
    label: rule.label,
    passed: rule.test(newPassword.value),
  })),
);

// --- Methods --- //

const submitSignIn = (event: Event): void => {
  const data = new FormData(event.currentTarget as HTMLFormElement);

  submittedMessage.value = `Submitted a password of ${String(data.get('sign_in_password')).length} characters. It is hidden again.`;
};
</script>

<template>
  <Head title="Password Input" />

  <Heading
    title="Password Input"
    description="A password field with a button that shows and hides what's typed"
  />

  <div
    class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start 2xl:grid-cols-3"
  >
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default</h3>
      <Field>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput v-model="password" name="password">
          <PasswordInputControl placeholder="Enter your password" />
          <PasswordInputToggle />
        </PasswordInput>
        <FieldDescription>
          Value: <span class="font-mono">{{ password || '(empty)' }}</span>
        </FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">New password</h3>
      <Field>
        <FieldLabel>Create a password</FieldLabel>
        <PasswordInput
          v-model="newPassword"
          name="new_password"
          auto-complete="new-password"
        >
          <PasswordInputControl />
          <PasswordInputToggle />
        </PasswordInput>
        <ul class="space-y-1 text-sm" aria-label="Password requirements">
          <li
            v-for="rule in checkedRules"
            :key="rule.label"
            :class="[
              'flex items-center gap-2',
              rule.passed ? 'text-foreground' : 'text-muted-foreground',
            ]"
          >
            <CheckIcon v-if="rule.passed" class="size-4" aria-hidden="true" />
            <XIcon v-else class="size-4" aria-hidden="true" />
            <span class="sr-only">{{ rule.passed ? 'Done:' : 'To do:' }}</span>
            {{ rule.label }}
          </li>
        </ul>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Caps Lock</h3>
      <Field>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput name="caps_lock_password">
          <PasswordInputControl />
          <PasswordInputToggle />
        </PasswordInput>
        <FieldDescription class="group-has-[[data-capslock]]/field:hidden">
          Turn on Caps Lock while typing to see the warning.
        </FieldDescription>
        <FieldDescription
          class="hidden font-medium text-foreground group-has-[[data-capslock]]/field:block"
        >
          Caps Lock is on.
        </FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Shown at first</h3>
      <Field>
        <FieldLabel>Wi-Fi password</FieldLabel>
        <PasswordInput
          name="wifi_password"
          default-value="maple-orbit-42"
          auto-complete="off"
          default-visible
        >
          <PasswordInputControl />
          <PasswordInputToggle />
        </PasswordInput>
        <FieldDescription>Guests read it from here.</FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>
      <Field disabled>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput name="disabled_password" default-value="hunter22">
          <PasswordInputControl />
          <PasswordInputToggle />
        </PasswordInput>
        <FieldDescription>Your administrator manages it.</FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Read-only</h3>
      <Field>
        <FieldLabel>Recovery key</FieldLabel>
        <PasswordInput
          name="recovery_key"
          default-value="7Hq2-vX9p-Lm4c"
          auto-complete="off"
          read-only
        >
          <PasswordInputControl />
          <PasswordInputToggle aria-label="Show recovery key" />
        </PasswordInput>
        <FieldDescription>You can show it, but not change it.</FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Error</h3>
      <Field invalid>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput name="invalid_password" default-value="abc">
          <PasswordInputControl aria-invalid="true" />
          <PasswordInputToggle />
        </PasswordInput>
        <FieldError>The password must be at least 8 characters.</FieldError>
      </Field>
    </div>

    <div class="space-y-3 md:col-span-2 2xl:col-span-1">
      <h3 class="text-sm font-medium text-muted-foreground">
        Hidden again on submit
      </h3>
      <form class="space-y-3" @submit.prevent="submitSignIn">
        <Field>
          <FieldLabel>Password</FieldLabel>
          <PasswordInput name="sign_in_password" required>
            <PasswordInputControl />
            <PasswordInputToggle />
          </PasswordInput>
          <FieldDescription>
            Show the password, then press Enter or Sign in.
          </FieldDescription>
        </Field>
        <Button type="submit">Sign in</Button>
        <p
          v-if="submittedMessage"
          role="status"
          class="text-sm text-muted-foreground"
        >
          {{ submittedMessage }}
        </p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { UserResource } from '@/types/api/UserResource';
import type { DataMutationScenario } from '@/types/dataMutation';
import type { FlashData, FormComponentSlotProps } from '@inertiajs/core';

import { Form, Head } from '@inertiajs/vue3';
import { AlertCircle, CircleCheck } from '@lucide/vue';
import { ref } from 'vue';

import UserController from '@/actions/App/Http/Controllers/UserController';
import InputField from '@/components/form/InputField.vue';
import PhoneNumberField from '@/components/form/PhoneNumberField.vue';
import Heading from '@/components/Heading.vue';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { dataMutation } from '@/routes/components';
import { isDataMutationFlash } from '@/types/dataMutation';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Data Mutation',
          href: dataMutation().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const scenarios: Array<{ value: DataMutationScenario; label: string }> = [
  { value: 'success', label: 'Success' },
  { value: 'error', label: 'Server error' },
];

// --- State --- //

const scenario = ref<DataMutationScenario>('success');
const createdUser = ref<UserResource>();
const failureMessage = ref<string>();

// --- Methods --- //

function clearOutcome(): void {
  createdUser.value = undefined;

  failureMessage.value = undefined;
}

function showOutcome(flash: FlashData): void {
  if (!isDataMutationFlash(flash)) {
    return;
  }

  createdUser.value = flash.createdUser;

  failureMessage.value = flash.createUserError;
}

/**
 * Validates the password once the confirmation has a value, so leaving the
 * password field first doesn't show an early "does not match" error. The
 * `confirmed` rule lives on `password`, so both fields are sent together.
 */
function validatePassword({
  validate,
  getData,
}: Pick<FormComponentSlotProps, 'validate' | 'getData'>): void {
  if (!getData().password_confirmation) {
    return;
  }

  validate({ only: ['password', 'password_confirmation'] });
}

function formatPhone(user: UserResource): string {
  if (!user.phone_number) {
    return '—';
  }

  return `${user.country_code ?? ''} ${user.phone_number}`.trim();
}

/** Clears the fields only after a simulated save, so a failure keeps the input. */
function resetAfterCreate({ reset }: { reset: () => void }): void {
  if (createdUser.value) {
    reset();
  }
}
</script>

<template>
  <Head title="Data Mutation" />

  <Heading
    title="Data Mutation"
    description="A user created with Inertia's Form component. Precognition checks each field against the server's rules as you leave it, and submitting simulates the save, so nothing is stored."
  />

  <section class="max-w-xl space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Create user</h3>

    <div class="flex flex-wrap items-center gap-2">
      <Button
        v-for="option in scenarios"
        :key="option.value"
        type="button"
        size="sm"
        :variant="scenario === option.value ? 'default' : 'outline'"
        :aria-pressed="scenario === option.value"
        @click="scenario = option.value"
      >
        {{ option.label }}
      </Button>
    </div>

    <Alert v-if="createdUser">
      <CircleCheck />
      <AlertTitle>User created</AlertTitle>
      <AlertDescription>
        <p>
          The server returned this user. The save was simulated, so it has no
          UUID or created date.
        </p>
        <dl
          class="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1"
          data-test="created-user"
        >
          <dt class="text-muted-foreground">Name</dt>
          <dd class="font-medium break-words text-foreground">
            {{ createdUser.name }}
          </dd>
          <dt class="text-muted-foreground">Email</dt>
          <dd class="break-all text-foreground">{{ createdUser.email }}</dd>
          <dt class="text-muted-foreground">Phone</dt>
          <dd class="text-foreground">{{ formatPhone(createdUser) }}</dd>
          <dt class="text-muted-foreground">UUID</dt>
          <dd class="text-foreground">{{ createdUser.uuid ?? '—' }}</dd>
          <dt class="text-muted-foreground">Created</dt>
          <dd class="text-foreground">{{ createdUser.created_at ?? '—' }}</dd>
        </dl>
      </AlertDescription>
    </Alert>

    <Alert v-if="failureMessage" variant="destructive">
      <AlertCircle />
      <AlertTitle>Request failed</AlertTitle>
      <AlertDescription>
        <p>{{ failureMessage }}</p>
      </AlertDescription>
    </Alert>

    <Form
      v-bind="UserController.store.form()"
      :options="{ preserveScroll: true, preserveState: true }"
      :validation-timeout="500"
      class="space-y-6"
      v-slot="{ errors, processing, validate, validating, getData }"
      @start="clearOutcome"
      @flash="showOutcome"
      @submit-complete="resetAfterCreate"
    >
      <input type="hidden" name="scenario" :value="scenario" />

      <InputField
        name="name"
        label="Name"
        autocomplete="name"
        placeholder="Full name"
        required
        :error="errors.name"
        @change="validate('name')"
      />

      <InputField
        name="email"
        type="email"
        label="Email address"
        autocomplete="email"
        placeholder="email@example.com"
        required
        :error="errors.email"
        @change="validate('email')"
      />

      <PhoneNumberField
        name="phone_number"
        dial-code-name="country_code"
        label="Phone number"
        placeholder="81234567890"
        description="Optional. Digits only, without the leading 0."
        :error="errors.phone_number ?? errors.country_code"
        @change="validate('phone_number')"
      />

      <InputField
        name="password"
        type="password"
        label="Password"
        autocomplete="new-password"
        required
        :error="errors.password"
        @change="validatePassword({ validate, getData })"
      />

      <InputField
        name="password_confirmation"
        type="password"
        label="Confirm password"
        autocomplete="new-password"
        required
        :error="errors.password_confirmation"
        @change="validatePassword({ validate, getData })"
      />

      <Button type="submit" :disabled="processing">
        <Spinner v-if="processing" />
        {{ processing ? 'Creating user…' : 'Create user' }}
      </Button>

      <p v-if="validating" role="status" class="text-sm text-muted-foreground">
        Checking with the server…
      </p>
    </Form>
  </section>
</template>

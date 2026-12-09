<script setup lang="ts">
import type { UserResource } from '@/types/api/UserResource';
import type {
  DataMutationFlash,
  DataMutationScenario,
} from '@/types/dataMutation';
import type { HttpExceptionResponse } from '@inertiajs/core';

import { Head, useForm } from '@inertiajs/vue3';
import { AlertCircle, CircleCheck } from '@lucide/vue';
import { ref } from 'vue';

import DataMutationPreviewController from '@/actions/App/Http/Controllers/DataMutationPreviewController';
import InputField from '@/components/form/InputField.vue';
import PasswordField from '@/components/form/PasswordField.vue';
import PhoneNumberField from '@/components/form/PhoneNumberField.vue';
import Heading from '@/components/Heading.vue';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { dataMutation } from '@/routes/components';
import {
  HTTP_SERVER_ERROR,
  HTTP_SESSION_EXPIRED,
} from '@/types/api/HttpStatus';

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
  { value: 'error', label: 'Handled error' },
  { value: 'unexpected', label: 'Unexpected error' },
];

/** What the page shows for each failure the server didn't flash a message for. */
const failureMessages = {
  sessionExpired: 'Your session expired. Refresh the page and try again.',
  serverError: 'Something went wrong on the server. Please try again.',
  requestFailed: 'The request failed. Please try again.',
  networkError:
    'The server could not be reached. Check your connection and try again.',
  unexpectedResponse:
    'The server sent an unexpected response. Please try again.',
} as const;

// --- State --- //

const scenario = ref<DataMutationScenario>('success');
const createdUser = ref<UserResource>();
const failureMessage = ref<string>();

/**
 * Uses `useForm` rather than the `<Form>` component: the fields bind to its
 * data with `v-model`, so `form.reset()` empties them after a save. The data
 * is a function so a reset always returns to blank fields. With plain data,
 * `useForm` makes the submitted values the new defaults after any successful
 * response, including the simulated server error. The scenario stays outside
 * the form data so a reset keeps the chosen one.
 */
const form = useForm(DataMutationPreviewController.store(), () => ({
  name: '',
  email: '',
  phone_number: '',
  country_code: '+62',
  password: '',
  password_confirmation: '',
}))
  .setValidationTimeout(500)
  .transform((data) => ({ ...data, scenario: scenario.value }));

// --- Methods --- //

const clearOutcome = (): void => {
  createdUser.value = undefined;

  failureMessage.value = undefined;
};

/**
 * Shows the flashed outcome, or a failure when the flash carries neither a
 * created user nor an error, so the submission never ends without feedback.
 * It reads the page's flash on success rather than using `onFlash`, which
 * doesn't fire when the flash is empty. The global flash type only declares
 * the shared `toast`, so `submit` narrows it to this page's
 * `DataMutationFlash`, the same way `defineProps` trusts the page's props.
 */
const showOutcome = (flash: DataMutationFlash): void => {
  if (flash.createdUser === undefined && flash.createUserError === undefined) {
    failureMessage.value = failureMessages.unexpectedResponse;

    return;
  }

  createdUser.value = flash.createdUser;

  failureMessage.value = flash.createUserError;

  if (flash.createdUser) {
    form.reset();
  }
};

/**
 * Shows a `4xx` or `5xx` response the server didn't turn into a flashed
 * outcome. Returning `false` keeps the page and the typed values instead of
 * opening Inertia's error page.
 */
const showHttpException = (response: HttpExceptionResponse): false => {
  if (response.status === HTTP_SESSION_EXPIRED) {
    failureMessage.value = failureMessages.sessionExpired;
  } else if (response.status >= HTTP_SERVER_ERROR) {
    failureMessage.value = failureMessages.serverError;
  } else {
    failureMessage.value = failureMessages.requestFailed;
  }

  return false;
};

/**
 * Shows a request that never reached the server. Returning `false` stops
 * Inertia from rethrowing the error as an unhandled rejection.
 */
const showNetworkError = (): false => {
  failureMessage.value = failureMessages.networkError;

  return false;
};

/**
 * Validates the password once the confirmation has a value, so leaving the
 * password field first doesn't show an early "does not match" error. The
 * `confirmed` rule lives on `password`, so both fields are sent together.
 */
const validatePassword = (): void => {
  if (!form.password_confirmation) {
    return;
  }

  form.validate({ only: ['password', 'password_confirmation'] });
};

const submit = (): void => {
  form.submit({
    preserveScroll: true,
    preserveState: true,
    onStart: clearOutcome,
    onSuccess: (page) => showOutcome(page.flash as DataMutationFlash),
    onHttpException: showHttpException,
    onNetworkError: showNetworkError,
  });
};

const formatPhone = (user: UserResource): string => {
  if (!user.phone_number) {
    return '—';
  }

  return `${user.country_code ?? ''} ${user.phone_number}`.trim();
};
</script>

<template>
  <Head title="Data Mutation" />

  <Heading
    title="Data Mutation"
    description="Creates a user with Inertia's useForm helper. Precognition checks each field against the server's rules as you leave it, and submitting simulates the save, so nothing is stored."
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

    <form class="space-y-6" @submit.prevent="submit">
      <InputField
        v-model="form.name"
        name="name"
        label="Name"
        autocomplete="name"
        placeholder="Full name"
        required
        :error="form.errors.name"
        @change="form.validate('name')"
      />

      <InputField
        v-model="form.email"
        name="email"
        type="email"
        label="Email address"
        autocomplete="email"
        placeholder="email@example.com"
        required
        :error="form.errors.email"
        @change="form.validate('email')"
      />

      <PhoneNumberField
        v-model="form.phone_number"
        v-model:dial-code="form.country_code"
        name="phone_number"
        dial-code-name="country_code"
        label="Phone number"
        placeholder="81234567890"
        description="Optional. Digits only, without the leading 0."
        :error="form.errors.phone_number ?? form.errors.country_code"
        @change="form.validate('phone_number')"
      />

      <PasswordField
        v-model="form.password"
        name="password"
        label="Password"
        autocomplete="new-password"
        required
        :error="form.errors.password"
        @change="validatePassword"
      />

      <PasswordField
        v-model="form.password_confirmation"
        name="password_confirmation"
        label="Confirm password"
        autocomplete="new-password"
        required
        :error="form.errors.password_confirmation"
        @change="validatePassword"
      />

      <Button type="submit" :disabled="form.processing">
        <Spinner v-if="form.processing" />
        {{ form.processing ? 'Creating user…' : 'Create user' }}
      </Button>

      <p
        v-if="form.validating"
        role="status"
        class="text-sm text-muted-foreground"
      >
        Checking with the server…
      </p>
    </form>
  </section>
</template>

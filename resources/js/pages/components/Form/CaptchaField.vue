<script setup lang="ts">
import { Head, useForm } from '@inertiajs/vue3';
import { useTemplateRef } from 'vue';

import CaptchaFieldController from '@/actions/App/Http/Controllers/CaptchaFieldController';
import {
  formCaptchaField,
  formInputField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import CaptchaField from '@/components/form/CaptchaField.vue';
import InputField from '@/components/form/InputField.vue';
import TextareaField from '@/components/form/TextareaField.vue';
import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';

// --- Props --- //

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Form',
          href: formInputField(),
        },
        {
          title: 'Captcha Field',
          href: formCaptchaField(),
        },
      ],
    },
  ],
});

// --- State --- //

const captcha = useTemplateRef('captcha');

/** The data is a function so `form.reset()` always returns to blank fields. */
const form = useForm(CaptchaFieldController.store(), () => ({
  name: '',
  message: '',
  captcha: '',
}));

// --- Methods --- //

/**
 * The server checks the captcha only once the other fields pass. After an
 * error on another field the token is unchecked, so it is kept. After a
 * success the challenge starts again. After a captcha error, a server error
 * or a lost response the token may be spent, so the challenge starts again
 * too, but only while the field still holds the submitted token: a token
 * that Turnstile refreshed during the request is unchecked.
 */
const submit = (): void => {
  const submittedToken = form.captcha;

  const resetIfTokenUnchanged = (): void => {
    if (form.captcha === submittedToken) {
      captcha.value?.reset();
    }
  };

  form.submit({
    preserveScroll: true,
    onSuccess: () => {
      form.reset();

      captcha.value?.reset();
    },
    onError: (errors) => {
      if (errors.captcha) {
        resetIfTokenUnchanged();
      }
    },
    onHttpException: resetIfTokenUnchanged,
    onNetworkError: resetIfTokenUnchanged,
  });
};
</script>

<template>
  <Head title="Captcha Field" />

  <Heading
    title="Captcha Field"
    description="A Cloudflare Turnstile challenge. The server checks the token only after the other fields pass, so fixing another field doesn't need a new challenge."
  />

  <div
    class="grid grid-cols-1 gap-10 md:grid-cols-2 md:items-start 2xl:grid-cols-3"
  >
    <section class="space-y-3 md:col-span-2 2xl:col-span-2">
      <h3 class="text-sm font-medium text-muted-foreground">In a form</h3>

      <form class="max-w-xl space-y-6" @submit.prevent="submit">
        <InputField
          v-model="form.name"
          name="name"
          label="Name"
          autocomplete="name"
          required
          :error="form.errors.name"
        />

        <TextareaField
          v-model="form.message"
          name="message"
          label="Message"
          required
          :error="form.errors.message"
        />

        <CaptchaField
          ref="captcha"
          v-model="form.captcha"
          label="Verification"
          action="contact"
          required
          description="Checked by the server once the other fields pass."
          :error="form.errors.captcha"
        />

        <Button type="submit" :disabled="form.processing">
          <Spinner v-if="form.processing" />
          {{ form.processing ? 'Sending…' : 'Send message' }}
        </Button>
      </form>
    </section>

    <section class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Error</h3>

      <CaptchaField
        id="captcha-error-example"
        label="Verification"
        error="The captcha verification failed. Please try again."
      />
    </section>
  </div>
</template>

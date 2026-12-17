<script setup lang="ts">
import type { Turnstile } from '@/lib/turnstile';
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

import { FieldLegend, FieldSet } from '@/components/ui/field';
import { useAppearance } from '@/composables/useAppearance';
import { useFieldIds } from '@/composables/useFieldIds';
import { loadTurnstile } from '@/lib/turnstile';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

/** The Turnstile token. Empty until the challenge passes, and again once it expires or fails. */
const model = defineModel<string>({ default: '' });

const props = defineProps<{
  label: string;
  /** Defaults to `captcha`. Set it when a page shows more than one field. */
  id?: string;
  description?: string;
  error?: string;
  hideLabel?: boolean;
  required?: boolean;
  /** Labels the challenge in Turnstile analytics, such as `contact`. */
  action?: string;
  class?: HTMLAttributes['class'];
}>();

const emit = defineEmits<{
  /** The token ran out. Turnstile fetches a new one on its own. */
  expired: [];
  /** The challenge failed, with Turnstile's error code. The field shows its own message. */
  error: [code: string];
}>();

// --- State --- //

const container = useTemplateRef<HTMLDivElement>('container');

const loadError = ref<string>();

/** Set while the latest challenge has failed in the browser. */
const challengeError = ref<string>();

let turnstile: Turnstile | undefined;

let widgetId: string | undefined;

let isUnmounted = false;

// --- Computed -- //

const fieldId = computed(() => props.id ?? 'captcha');

/** A failed challenge comes first, since the server's error is about an older token. */
const shownError = computed(
  () => challengeError.value ?? props.error ?? loadError.value,
);

// --- Hooks --- //

const { resolvedAppearance } = useAppearance();

const { describedBy } = useFieldIds({
  id: fieldId,
  description: () => props.description,
  error: shownError,
  ariaDescribedby: undefined,
});

onMounted(async () => {
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    loadError.value =
      'The verification challenge is not set up. Set VITE_TURNSTILE_SITE_KEY.';

    return;
  }

  try {
    turnstile = await loadTurnstile();
  } catch {
    loadError.value =
      'The verification challenge could not load. Reload the page and try again.';

    return;
  }

  if (isUnmounted || !container.value) {
    return;
  }

  widgetId = turnstile.render(container.value, {
    sitekey: siteKey,
    theme: resolvedAppearance.value,
    action: props.action,
    'response-field': false,
    callback: (token) => {
      model.value = token;

      challengeError.value = undefined;
    },
    'expired-callback': () => {
      model.value = '';

      emit('expired');
    },
    'error-callback': (code) => {
      model.value = '';

      challengeError.value =
        'The captcha verification failed. Reload the page and try again.';

      emit('error', code);
    },
  });
});

onBeforeUnmount(() => {
  isUnmounted = true;

  if (turnstile && widgetId !== undefined) {
    turnstile.remove(widgetId);
  }
});

// --- Methods --- //

/**
 * Clears the token and starts a new challenge. Call it once the server has
 * checked the token, since Turnstile accepts each token only once.
 */
const reset = (): void => {
  model.value = '';

  challengeError.value = undefined;

  if (turnstile && widgetId !== undefined) {
    turnstile.reset(widgetId);
  }
};

defineExpose({ reset });
</script>

<template>
  <FieldSet
    :class="cn('gap-3', props.class)"
    :data-invalid="shownError ? '' : undefined"
    :aria-describedby="describedBy"
  >
    <FieldLegend
      variant="label"
      :class="
        cn(
          'flex gap-1',
          shownError && 'text-destructive',
          hideLabel && 'sr-only',
        )
      "
    >
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-destructive">
        *
      </span>
    </FieldLegend>

    <div
      :id="fieldId"
      ref="container"
      class="flex min-h-16.25 justify-center"
    />

    <!-- The server's `ValidateCaptcha` reads the token from `captcha`. -->
    <input type="hidden" name="captcha" :value="model" />

    <FieldFeedback
      :id="fieldId"
      :description="description"
      :error="shownError"
    />
  </FieldSet>
</template>

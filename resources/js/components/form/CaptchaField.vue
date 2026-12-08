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

const props = withDefaults(
  defineProps<{
    label: string;
    /** The server's `ValidateCaptcha` reads the token from `captcha`. */
    name?: string;
    /** Defaults to the name. */
    id?: string;
    description?: string;
    error?: string;
    hideLabel?: boolean;
    required?: boolean;
    /** Labels the challenge in Turnstile analytics, such as `contact`. */
    action?: string;
    class?: HTMLAttributes['class'];
  }>(),
  { name: 'captcha' },
);

const emit = defineEmits<{
  /** The token ran out. Turnstile fetches a new one on its own. */
  expired: [];
  /** The challenge failed, with Turnstile's error code. */
  error: [code: string];
}>();

// --- State --- //

const container = useTemplateRef<HTMLDivElement>('container');

const loadError = ref<string>();

let turnstile: Turnstile | undefined;

let widgetId: string | undefined;

let isUnmounted = false;

// --- Computed -- //

const fieldId = computed(() => props.id ?? props.name);

const shownError = computed(() => props.error ?? loadError.value);

// --- Hooks --- //

const { resolvedAppearance } = useAppearance();

const { describedBy } = useFieldIds({
  id: fieldId,
  description: () => props.description,
  error: shownError,
  ariaDescribedby: undefined,
});

onMounted(async () => {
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

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    loadError.value =
      'The verification challenge is not set up. Set VITE_TURNSTILE_SITE_KEY.';

    return;
  }

  widgetId = turnstile.render(container.value, {
    sitekey: siteKey,
    theme: resolvedAppearance.value,
    action: props.action,
    'response-field': false,
    callback: (token) => {
      model.value = token;
    },
    'expired-callback': () => {
      model.value = '';

      emit('expired');
    },
    'error-callback': (code) => {
      model.value = '';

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
function reset(): void {
  model.value = '';

  if (turnstile && widgetId !== undefined) {
    turnstile.reset(widgetId);
  }
}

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

    <div :id="fieldId" ref="container" class="min-h-16.25" />

    <input type="hidden" :name="name" :value="model" />

    <FieldFeedback
      :id="fieldId"
      :description="description"
      :error="shownError"
    />
  </FieldSet>
</template>

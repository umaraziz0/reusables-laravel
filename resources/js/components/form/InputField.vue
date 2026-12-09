<script setup lang="ts">
import type { HTMLAttributes, InputTypeHTMLAttribute } from 'vue';

import { cn } from 'cn';
import { computed, ref, useAttrs } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from '@/components/ui/password-input';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

const model = defineModel<string>();

const props = defineProps<{
  name: string;
  label: string;
  id?: string;
  description?: string;
  error?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: string;
  class?: HTMLAttributes['class'];
  /** Styles the input itself. Set widths on `class`: Field forces its children to full width. */
  inputClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
  type?: InputTypeHTMLAttribute;
}>();

const attrs = useAttrs();

// --- Refs --- //

const emailSuggestion = ref<string>();

// --- Computed -- //

const emailSpellingListeners = computed(() =>
  props.type === 'email'
    ? { blur: checkEmailSpelling, input: clearEmailSuggestion }
    : {},
);

const inputId = computed(() => props.id ?? props.name);

/**
 * Splits the form options PasswordInput owns from the attributes for its native input.
 */
const passwordAttrs = computed(() => {
  const { autocomplete, readonly, form, ...controlAttrs } = attrs;

  return {
    root: {
      autoComplete: typeof autocomplete === 'string' ? autocomplete : undefined,
      readOnly: readonly === '' || readonly === true || readonly === 'true',
      form: typeof form === 'string' ? form : undefined,
    },
    control: controlAttrs,
  };
});

// --- Methods --- //

/**
 * Lazy-loads the spell checker so only email inputs pay for it.
 */
const checkEmailSpelling = async (event: FocusEvent): Promise<void> => {
  // oxlint-disable-next-line @nkzw/no-instanceof -- Narrows a same-document DOM event target; uncontrolled inputs have no model value to read instead.
  if (!(event.target instanceof HTMLInputElement)) {
    return;
  }

  const input = event.target;
  const email = input.value.trim();

  if (!email) {
    clearEmailSuggestion();

    return;
  }

  const { run } = await import('@zootools/email-spell-checker');

  if (input.value.trim() !== email) {
    return;
  }

  emailSuggestion.value = run({ email })?.full;
};

const clearEmailSuggestion = (): void => {
  emailSuggestion.value = undefined;
};

const applyEmailSuggestion = (): void => {
  model.value = emailSuggestion.value;

  clearEmailSuggestion();
};
</script>

<template>
  <Field
    :class="props.class"
    :invalid="error ? true : undefined"
    :disabled="disabled"
  >
    <FieldLabel :class="cn('gap-1', hideLabel && 'sr-only')">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-destructive">
        *
      </span>
    </FieldLabel>

    <PasswordInput
      v-if="type === 'password'"
      v-model="model"
      :name="name"
      :required="required"
      :disabled="disabled"
      :default-value="defaultValue"
      v-bind="passwordAttrs.root"
    >
      <PasswordInputControl
        :id="inputId"
        :class="inputClass"
        :aria-describedby="ariaDescribedby"
        :aria-invalid="ariaInvalid"
        v-bind="passwordAttrs.control"
      />
      <PasswordInputToggle />
    </PasswordInput>

    <Input
      v-else
      :id="inputId"
      v-model="model"
      :name="name"
      :class="inputClass"
      :aria-describedby="ariaDescribedby"
      :aria-invalid="ariaInvalid"
      :required="required"
      :disabled="disabled"
      :type="type"
      :default-value="defaultValue"
      v-bind="$attrs"
      v-on="emailSpellingListeners"
    />

    <FieldFeedback :id="inputId" :description="description" :error="error">
      <template v-if="emailSuggestion" #default>
        <span role="status">
          Did you mean
          <button
            type="button"
            class="font-medium text-foreground underline underline-offset-4 hover:text-primary"
            @click="applyEmailSuggestion"
          >
            {{ emailSuggestion }}</button
          >?
        </span>
      </template>
    </FieldFeedback>
  </Field>
</template>

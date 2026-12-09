<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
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
  readonly?: boolean;
  defaultValue?: string;
  /** `current-password` (the default) for signing in, `new-password` for signing up or changing it. */
  autocomplete?: 'current-password' | 'new-password' | 'off';
  /** The id of the form the field belongs to, when it isn't inside it. */
  form?: string;
  class?: HTMLAttributes['class'];
  /** Styles the field box. Set widths on `class`: Field forces its children to full width. */
  inputClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
}>();

// --- Computed -- //

const inputId = computed(() => props.id ?? props.name);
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
      v-model="model"
      :class="inputClass"
      :name="name"
      :required="required"
      :disabled="disabled"
      :read-only="readonly"
      :default-value="defaultValue"
      :auto-complete="autocomplete"
      :form="form"
    >
      <PasswordInputControl
        :id="inputId"
        :aria-describedby="ariaDescribedby"
        :aria-invalid="ariaInvalid"
        v-bind="$attrs"
      />
      <PasswordInputToggle />
    </PasswordInput>

    <FieldFeedback :id="inputId" :description="description" :error="error" />
  </Field>
</template>

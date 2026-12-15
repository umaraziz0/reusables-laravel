<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from '@/components/ui/number-input';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

/** The number, or null when the field is empty. */
const model = defineModel<number | null>();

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
  defaultValue?: number;
  min?: number;
  max?: number;
  /** How far the arrow keys and the buttons move the value. Typed values snap to it. */
  step?: number;
  /** How far Page Up, Page Down, and Shift with an arrow key or a button move it. */
  largeStep?: number;
  /** How far Alt (Option) with an arrow key moves it. */
  smallStep?: number;
  /** How the value shows, like `{ style: 'currency', currency: 'USD' }`. The form still submits the plain number. */
  format?: Intl.NumberFormatOptions;
  /** The locale to format for and read typed numbers in. Defaults to the page's `lang`. */
  locale?: string;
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

    <NumberInput
      v-model:value="model"
      :name="name"
      :required="required"
      :disabled="disabled"
      :read-only="readonly"
      :default-value="defaultValue"
      :min="min"
      :max="max"
      :step="step"
      :large-step="largeStep"
      :small-step="smallStep"
      :format="format"
      :locale="locale"
      :form="form"
    >
      <NumberInputGroup :class="inputClass">
        <NumberInputDecrement />
        <NumberInputControl
          :id="inputId"
          :aria-describedby="ariaDescribedby"
          :aria-invalid="ariaInvalid"
          v-bind="$attrs"
        />
        <NumberInputIncrement />
      </NumberInputGroup>
    </NumberInput>

    <FieldFeedback :id="inputId" :description="description" :error="error" />
  </Field>
</template>

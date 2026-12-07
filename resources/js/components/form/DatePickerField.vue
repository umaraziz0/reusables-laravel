<script setup lang="ts">
import type { DateMatchers } from '@ui-sdk/vue/date-picker';
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerInput,
  DatePickerTrigger,
} from '@/components/ui/date-picker';
import { Field, FieldLabel } from '@/components/ui/field';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

/** An ISO date such as `2026-10-16`, or `null` when empty. */
const model = defineModel<string | null>();

const props = defineProps<{
  name: string;
  label: string;
  id?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Shows a button that clears the date. */
  clearable?: boolean;
  defaultValue?: string;
  /** The earliest ISO date that can be picked. */
  min?: string;
  /** The latest ISO date that can be picked. */
  max?: string;
  /** Dates that can't be picked: ISO dates, `{ from, to }`, `{ weekday: [0, 6] }`, `{ before }`, `{ after }` or a function. */
  unavailable?: DateMatchers;
  /** The language of the calendar and typed dates. Defaults to the page's `lang`. */
  locale?: string;
  class?: HTMLAttributes['class'];
  /** Styles the input itself. Set widths on `class`: Field forces its children to full width. */
  inputClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
}>();

// --- Slots --- //

defineSlots<{
  /** Extra content under the calendar, such as `DatePickerPreset` buttons. */
  presets?: () => Array<VNode>;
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

    <DatePicker
      v-model:value="model"
      :name="name"
      :required="required"
      :disabled="disabled"
      :read-only="readOnly"
      :default-value="defaultValue"
      :min="min"
      :max="max"
      :unavailable="unavailable"
      :locale="locale"
      presentation="auto"
    >
      <div
        class="relative flex items-center has-[[data-slot=date-picker-input]:disabled]:opacity-50"
      >
        <DatePickerInput
          :id="inputId"
          :placeholder="placeholder"
          :aria-describedby="ariaDescribedby"
          :aria-invalid="ariaInvalid"
          :class="cn(clearable ? 'pr-17' : 'pr-10', inputClass)"
          v-bind="$attrs"
        />

        <div class="absolute right-1 flex items-center">
          <DatePickerClear v-if="clearable" />
          <DatePickerTrigger />
        </div>
      </div>

      <DatePickerContent>
        <slot name="presets" />
      </DatePickerContent>
    </DatePicker>

    <FieldFeedback :id="inputId" :description="description" :error="error" />
  </Field>
</template>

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
import { DATE_MASK_PLACEHOLDER, maskDateInput } from '@/lib/dateMask';

import FieldFeedback from './FieldFeedback.vue';

// --- Types --- //

/** A start and an end ISO date, such as `['2026-10-16', '2026-10-20']`. */
export type DateRange = [string, string];

// --- Props --- //

defineOptions({ inheritAttrs: false });

/** `null` until both ends hold a valid date. */
const model = defineModel<DateRange | null>();

const props = defineProps<{
  /** Both ends submit under it unless `startName` and `endName` are set. */
  name: string;
  label: string;
  /** The start input's id. The end input takes `${id}-end`. */
  id?: string;
  /** The name the start date submits under. */
  startName?: string;
  /** The name the end date submits under. */
  endName?: string;
  description?: string;
  error?: string;
  /** Defaults to the format to type, `DD/MM/YYYY`. */
  startPlaceholder?: string;
  /** Defaults to the format to type, `DD/MM/YYYY`. */
  endPlaceholder?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Shows a button that clears the range. */
  clearable?: boolean;
  defaultValue?: DateRange;
  /** The earliest ISO date that can be picked. */
  min?: string;
  /** The latest ISO date that can be picked. */
  max?: string;
  /** The fewest days the range can span, counting both ends. */
  minDays?: number;
  /** The most days the range can span, counting both ends. */
  maxDays?: number;
  /** Dates that can't be picked: ISO dates, `{ from, to }`, `{ weekday: [0, 6] }`, `{ before }`, `{ after }` or a function. */
  unavailable?: DateMatchers;
  /** The language of the calendar. Defaults to `en-GB`, which reads typed dates as `DD/MM/YYYY` like the input mask. */
  locale?: string;
  /** How many months the calendar shows side by side. Defaults to 2. */
  months?: number;
  class?: HTMLAttributes['class'];
  /** Styles the box around both inputs. Set widths on `class`: Field forces its children to full width. */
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

const monthCount = computed(() => props.months ?? 2);

/** Both inputs sit borderless inside the shared box. */
const segmentClass =
  'h-full w-0 flex-1 rounded-none border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent';

/**
 * ui-sdk's Field names and describes only the start input, so the end input
 * gets the same description and error links by hand. Its `aria-invalid`
 * follows its own text, which the date picker owns.
 */
const endDescribedby = computed(() => {
  const feedbackId = props.error
    ? `${inputId.value}-error`
    : props.description
      ? `${inputId.value}-description`
      : undefined;

  return (
    [props.ariaDescribedby, feedbackId].filter(Boolean).join(' ') || undefined
  );
});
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
      mode="range"
      :name="name"
      :start-name="startName"
      :end-name="endName"
      :required="required"
      :disabled="disabled"
      :read-only="readOnly"
      :default-value="defaultValue"
      :min="min"
      :max="max"
      :min-days="minDays"
      :max-days="maxDays"
      :unavailable="unavailable"
      :locale="locale ?? 'en-GB'"
      :months="monthCount"
      page-by="page"
      presentation="auto"
    >
      <div
        :class="
          cn(
            'flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-transparent pl-3 shadow-xs transition-[color,box-shadow] dark:bg-input/30',
            'has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50',
            'has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40',
            'has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50',
            inputClass,
          )
        "
        @input.capture="maskDateInput"
      >
        <DatePickerInput
          :id="inputId"
          :placeholder="startPlaceholder ?? DATE_MASK_PLACEHOLDER"
          inputmode="numeric"
          :aria-describedby="ariaDescribedby"
          :aria-invalid="ariaInvalid"
          :class="segmentClass"
          v-bind="$attrs"
        />

        <span aria-hidden="true" class="px-2 text-muted-foreground">–</span>

        <DatePickerInput
          :id="`${inputId}-end`"
          end
          :aria-label="`${label} end`"
          :placeholder="endPlaceholder ?? DATE_MASK_PLACEHOLDER"
          inputmode="numeric"
          :aria-describedby="endDescribedby"
          :class="segmentClass"
        />

        <div class="flex items-center pr-1">
          <DatePickerClear v-if="clearable" />
          <DatePickerTrigger />
        </div>
      </div>

      <DatePickerContent :months="monthCount">
        <slot name="presets" />
      </DatePickerContent>
    </DatePicker>

    <FieldFeedback :id="inputId" :description="description" :error="error" />
  </Field>
</template>

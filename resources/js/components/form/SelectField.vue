<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import FieldFeedback from './FieldFeedback.vue';

// --- Types --- //

export interface SelectFieldOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

// --- Props --- //

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number>();

const props = defineProps<{
  name: string;
  label: string;
  /**
   * Rendered as items unless the default slot supplies its own. Leave the
   * model undefined for "no selection", which shows the placeholder.
   */
  options?: Array<SelectFieldOption>;
  id?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: string | number;
  class?: HTMLAttributes['class'];
  /** Styles the trigger itself. Set widths on `class`: Field forces its children to full width. */
  triggerClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
}>();

// --- Computed -- //

const selectId = computed(() => props.id ?? props.name);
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

    <Select
      v-model="model"
      :name="name"
      :required="required"
      :disabled="disabled"
      :default-value="defaultValue"
    >
      <SelectTrigger
        :id="selectId"
        :class="cn('w-full', triggerClass)"
        :aria-describedby="ariaDescribedby"
        :aria-invalid="ariaInvalid"
        v-bind="$attrs"
      >
        <SelectValue :placeholder="placeholder" />
      </SelectTrigger>

      <SelectContent>
        <slot>
          <SelectItem
            v-for="option in options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
          >
            {{ option.label }}
          </SelectItem>
        </slot>
      </SelectContent>
    </Select>

    <FieldFeedback :id="selectId" :description="description" :error="error" />
  </Field>
</template>

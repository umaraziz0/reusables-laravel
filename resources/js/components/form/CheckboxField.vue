<script setup lang="ts">
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldLabel } from '@/components/ui/field';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

/** Defaults to undefined: an absent boolean model would cast to false and override `defaultValue`. */
const model = defineModel<boolean | undefined>({ default: undefined });

const props = defineProps<{
  name: string;
  /** Plain-text label. Use the `label` slot for rich content such as links. */
  label?: string;
  id?: string;
  description?: string;
  error?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: boolean;
  /** Submitted when checked. Defaults to "1" so Laravel's `boolean` rule accepts it. */
  value?: string;
  class?: HTMLAttributes['class'];
  /** Styles the checkbox itself. Layout classes belong on `class`. */
  checkboxClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
}>();

// --- Slots --- //

defineSlots<{
  /** Rich label content, such as text with links. Replaces `label`. */
  label?: () => Array<VNode>;
}>();

// --- Computed -- //

const checkboxId = computed(() => props.id ?? props.name);
</script>

<template>
  <Field
    orientation="horizontal"
    :class="props.class"
    :invalid="error ? true : undefined"
    :disabled="disabled"
  >
    <Checkbox
      :id="checkboxId"
      v-model="model"
      :name="name"
      :default-checked="defaultValue"
      :value="value ?? '1'"
      :class="checkboxClass"
      :aria-describedby="ariaDescribedby"
      :aria-invalid="ariaInvalid"
      :required="required"
      :disabled="disabled"
      v-bind="$attrs"
    />

    <div class="flex flex-1 flex-col gap-1.5 leading-snug">
      <FieldLabel :class="cn('gap-1 font-normal', hideLabel && 'sr-only')">
        <slot name="label">{{ label }}</slot>
        <span v-if="required" aria-hidden="true" class="text-destructive">
          *
        </span>
      </FieldLabel>

      <FieldFeedback
        :id="checkboxId"
        :description="description"
        :error="error"
      />
    </div>
  </Field>
</template>

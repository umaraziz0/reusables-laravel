<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

/** Defaults to undefined: an absent boolean model would cast to false and override `defaultValue`. */
const model = defineModel<boolean | undefined>({ default: undefined });

const props = defineProps<{
  name: string;
  label: string;
  id?: string;
  description?: string;
  error?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: boolean;
  /** Submitted when on. Defaults to "1" so Laravel's `boolean` rule accepts it. */
  value?: string;
  class?: HTMLAttributes['class'];
  /** Styles the switch itself. Layout classes belong on `class`. */
  switchClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
}>();

// --- Computed -- //

const switchId = computed(() => props.id ?? props.name);
</script>

<template>
  <Field
    orientation="horizontal"
    :class="props.class"
    :invalid="error ? true : undefined"
    :disabled="disabled"
  >
    <div class="flex flex-1 flex-col gap-1.5 leading-snug">
      <FieldLabel :class="cn('gap-1', hideLabel && 'sr-only')">
        {{ label }}
        <span v-if="required" aria-hidden="true" class="text-destructive">
          *
        </span>
      </FieldLabel>

      <FieldFeedback :id="switchId" :description="description" :error="error" />
    </div>

    <Switch
      :id="switchId"
      v-model="model"
      :name="name"
      :default-checked="defaultValue"
      :value="value ?? '1'"
      :class="switchClass"
      :aria-describedby="ariaDescribedby"
      :aria-invalid="ariaInvalid"
      :required="required"
      :disabled="disabled"
      v-bind="$attrs"
    />
  </Field>
</template>

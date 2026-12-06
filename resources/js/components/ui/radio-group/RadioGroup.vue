<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { RadioGroup } from '@ui-sdk/vue/radio';
import { cn } from 'cn';

type RadioValue = string | number | null;

const props = withDefaults(
  defineProps<{
    modelValue?: RadioValue;
    defaultValue?: RadioValue;
    class?: HTMLAttributes['class'];
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
  },
);

const emits = defineEmits<{
  'update:modelValue': [value: string | null];
}>();

/** ui-sdk radios hold string values, so numeric values are compared as text. */
function toRadioValue(value: RadioValue): string | null {
  return value === null ? null : String(value);
}
</script>

<template>
  <RadioGroup
    data-slot="radio-group"
    :value="modelValue === undefined ? undefined : toRadioValue(modelValue)"
    :default-value="
      defaultValue === undefined ? undefined : toRadioValue(defaultValue)
    "
    :class="cn('grid gap-3', props.class)"
    @value-change="(value: string | null) => emits('update:modelValue', value)"
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </RadioGroup>
</template>

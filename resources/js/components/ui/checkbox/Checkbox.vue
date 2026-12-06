<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Check } from '@lucide/vue';
import { Checkbox, CheckboxIndicator } from '@ui-sdk/vue/checkbox';

import { cn } from '@/lib/utils';

type CheckedState = boolean | 'indeterminate';

const props = withDefaults(
  defineProps<{
    modelValue?: CheckedState;
    defaultValue?: CheckedState;
    class?: HTMLAttributes['class'];
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
  },
);

const emits = defineEmits<{
  'update:modelValue': [value: CheckedState];
}>();
</script>

<template>
  <Checkbox
    :checked="modelValue"
    :default-checked="defaultValue"
    :class="
      cn(
        'peer size-4 shrink-0 rounded-[4px] border border-input shadow-xs transition-shadow outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground',
        props.class,
      )
    "
    @checked-change="(value: CheckedState) => emits('update:modelValue', value)"
  >
    <template #default="{ state }">
      <CheckboxIndicator
        class="grid place-content-center text-current transition-none"
      >
        <slot :state="state">
          <Check class="size-3.5" />
        </slot>
      </CheckboxIndicator>
    </template>
  </Checkbox>
</template>

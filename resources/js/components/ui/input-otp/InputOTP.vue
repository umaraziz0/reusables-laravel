<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { OTPInput } from '@ui-sdk/vue/otp-input';

import { cn } from '@/lib/utils';

const props = defineProps<{
  modelValue?: string;
  defaultValue?: string;
  maxlength?: number;
  class?: HTMLAttributes['class'];
}>();

const emits = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <OTPInput
    :value="modelValue"
    :default-value="defaultValue"
    :max-length="maxlength"
    :class="cn('flex items-center gap-2 has-disabled:opacity-50', props.class)"
    @value-change="(value: string) => emits('update:modelValue', value)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </OTPInput>
</template>

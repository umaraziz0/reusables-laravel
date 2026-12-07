<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { OTPInput } from '@ui-sdk/vue/otp-input';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <OTPInput
    :class="cn('flex items-center gap-2 has-disabled:opacity-50', props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </OTPInput>
</template>

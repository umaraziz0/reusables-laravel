<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { OTPInputGroup } from '@ui-sdk/vue/otp-input';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <OTPInputGroup :class="cn('flex items-center', props.class)">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </OTPInputGroup>
</template>

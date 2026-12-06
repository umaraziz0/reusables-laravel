<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { RadioGroup } from '@ui-sdk/vue/radio';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <RadioGroup :class="cn('grid gap-3', props.class)">
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </RadioGroup>
</template>

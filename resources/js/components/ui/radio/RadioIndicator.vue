<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CircleIcon } from '@lucide/vue';
import { RadioIndicator } from '@ui-sdk/vue/radio';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <RadioIndicator
    :class="
      cn('absolute inset-0 flex items-center justify-center', props.class)
    "
  >
    <slot>
      <CircleIcon class="size-2 fill-primary" />
    </slot>
  </RadioIndicator>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NumberInputControl } from '@ui-sdk/vue/number-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NumberInputControl
    :class="
      cn(
        'h-full w-full min-w-0 flex-1 bg-transparent px-3 py-1 text-center text-base tabular-nums outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed md:text-sm',
        props.class,
      )
    "
  />
</template>

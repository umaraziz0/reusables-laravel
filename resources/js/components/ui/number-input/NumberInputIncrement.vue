<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PlusIcon } from '@lucide/vue';
import { NumberInputIncrement } from '@ui-sdk/vue/number-input';
import { cn } from 'cn';

const { ariaLabel = 'Increase', class: className } = defineProps<{
  ariaLabel?: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <NumberInputIncrement
    v-slot="{ state }"
    :aria-label="ariaLabel"
    :class="
      cn(
        'inline-flex h-full w-9 shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors outline-none select-none hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 data-disabled:in-data-disabled:opacity-100 [&_svg]:size-4',
        className,
      )
    "
  >
    <slot :state="state">
      <PlusIcon aria-hidden="true" />
    </slot>
  </NumberInputIncrement>
</template>

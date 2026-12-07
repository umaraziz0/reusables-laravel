<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ChevronDown } from '@lucide/vue';
import { CollapsibleTrigger } from '@ui-sdk/vue/collapsible';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <CollapsibleTrigger
    :class="
      cn(
        'flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium hover:bg-accent hover:text-accent-foreground data-open:[&>svg]:rotate-180',
        props.class,
      )
    "
  >
    <slot />
    <slot name="icon">
      <ChevronDown
        aria-hidden="true"
        class="size-4 shrink-0 transition-transform"
      />
    </slot>
  </CollapsibleTrigger>
</template>

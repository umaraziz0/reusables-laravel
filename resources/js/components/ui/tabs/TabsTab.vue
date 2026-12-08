<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { TabsTab } from '@ui-sdk/vue/tabs';
import { cn } from 'cn';

const props = defineProps<{
  value: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <TabsTab
    :value="value"
    :class="
      cn(
        `relative z-10 inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium whitespace-nowrap text-foreground/60 transition-[color,box-shadow] outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:text-foreground/60 data-selected:text-foreground data-[orientation=vertical]:justify-start dark:text-muted-foreground dark:data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
        props.class,
      )
    "
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </TabsTab>
</template>

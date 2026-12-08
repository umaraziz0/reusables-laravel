<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { TabsIndicator, TabsList } from '@ui-sdk/vue/tabs';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <TabsList
    :class="
      cn(
        'relative inline-flex h-9 w-fit max-w-full [scrollbar-width:none] items-center overflow-x-auto rounded-lg bg-muted p-[3px] text-muted-foreground data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch [&::-webkit-scrollbar]:hidden',
        props.class,
      )
    "
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
      <TabsIndicator
        class="absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-md border border-transparent bg-background shadow-sm transition-[top,left,width,height] duration-200 not-data-visible:opacity-0 data-[activation-direction=none]:transition-none motion-reduce:transition-none dark:border-input dark:bg-input/30"
      />
    </template>
  </TabsList>
</template>

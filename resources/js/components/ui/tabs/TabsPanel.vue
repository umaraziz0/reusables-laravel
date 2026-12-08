<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { TabsPanel } from '@ui-sdk/vue/tabs';
import { cn } from 'cn';

const props = defineProps<{
  value: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <TabsPanel
    :value="value"
    :class="
      cn(
        'flex-1 rounded-md text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        props.class,
      )
    "
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </TabsPanel>
</template>

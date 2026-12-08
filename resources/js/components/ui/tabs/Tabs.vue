<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Tabs } from '@ui-sdk/vue/tabs';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <Tabs
    :class="
      cn(
        'flex flex-col gap-2 data-[orientation=vertical]:flex-row',
        props.class,
      )
    "
  >
    <template #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
  </Tabs>
</template>

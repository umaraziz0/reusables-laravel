<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FileInputItem } from '@ui-sdk/vue/file-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FileInputItem
    :class="
      cn(
        'flex h-9 min-w-0 items-center gap-2 rounded-md border border-input px-3 text-sm text-foreground shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30',
        '[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground',
        props.class,
      )
    "
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </FileInputItem>
</template>

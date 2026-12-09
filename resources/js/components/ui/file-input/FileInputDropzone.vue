<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FileInputDropzone } from '@ui-sdk/vue/file-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FileInputDropzone
    :class="
      cn(
        'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input px-6 py-8 text-center text-sm text-foreground transition-colors outline-none dark:bg-input/30',
        'focus-within:border-ring',
        'data-drag-accept:border-primary data-drag-accept:bg-accent/50',
        'data-drag-reject:border-destructive data-drag-reject:bg-destructive/5',
        'group-data-invalid/field:border-destructive',
        'data-disabled:cursor-not-allowed data-disabled:opacity-50',
        '[&_svg:not([class*=size-])]:size-6 [&>svg]:text-muted-foreground',
        props.class,
      )
    "
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </FileInputDropzone>
</template>

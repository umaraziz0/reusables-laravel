<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FileIcon } from '@lucide/vue';

import {
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  formatFileSize,
} from '@/components/ui/file-input';

// --- Props --- //

/** The chosen file of a file field, with its size and a remove button. */
defineProps<{
  /** Names the list for screen readers, like "Resume file". */
  ariaLabel: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <FileInputList :aria-label="ariaLabel" :class="$props.class">
    <FileInputItem v-slot="{ state }">
      <FileIcon aria-hidden="true" />
      <span class="min-w-0 truncate">{{ state.file.name }}</span>
      <span class="shrink-0 text-xs text-muted-foreground">
        {{ formatFileSize(state.file.size) }}
      </span>
      <FileInputItemRemove />
    </FileInputItem>
  </FileInputList>
</template>

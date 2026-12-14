<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Skeleton } from '@/components/ui/skeleton';

/**
 * The shell every chart renders in: an image labelled by `title`, a skeleton
 * while `loading`, and a "No data" box when `empty`. The label gains
 * "(loading)" or "(no data)", because a screen reader reads only the label of
 * an image. `name` sets the `data-slot`, and `<name>-empty` on the empty box.
 */
const props = defineProps<{
  name: string;
  title: string;
  loading: boolean;
  empty: boolean;
  class?: HTMLAttributes['class'];
}>();

const accessibleLabel = computed(() => {
  if (props.loading) {
    return `${props.title} (loading)`;
  }

  return props.empty ? `${props.title} (no data)` : props.title;
});
</script>

<template>
  <div
    :data-slot="name"
    role="img"
    :aria-label="accessibleLabel"
    :aria-busy="loading || undefined"
    :class="cn('relative h-80 w-full', props.class)"
  >
    <Skeleton v-if="loading" class="size-full" />
    <div
      v-else-if="empty"
      :data-slot="`${name}-empty`"
      class="flex size-full items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground"
    >
      No data
    </div>
    <slot v-else />
  </div>
</template>

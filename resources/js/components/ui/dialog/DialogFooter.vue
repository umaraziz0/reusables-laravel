<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import DialogClose from './DialogClose.vue';

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class'];
    showCloseButton?: boolean;
  }>(),
  {
    showCloseButton: false,
  },
);
</script>

<template>
  <div
    data-slot="dialog-footer"
    :class="
      cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', props.class)
    "
  >
    <slot />
    <DialogClose v-if="showCloseButton">
      <template #render="{ props: closeProps }">
        <Button v-bind="closeProps" variant="outline"> Close </Button>
      </template>
    </DialogClose>
  </div>
</template>

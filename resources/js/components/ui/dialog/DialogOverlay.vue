<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { DialogBackdrop } from '@ui-sdk/vue/dialog';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <DialogBackdrop
    :class="
      cn(
        'fixed inset-0 z-50 m-0 bg-black/80 duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:fill-mode-forwards',
        props.class,
      )
    "
  />
</template>

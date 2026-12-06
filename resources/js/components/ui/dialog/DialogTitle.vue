<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { DialogTitle } from '@ui-sdk/vue/dialog';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <DialogTitle :class="cn('text-lg leading-none font-semibold', props.class)">
    <slot />
  </DialogTitle>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { DrawerBackdrop } from '@ui-sdk/vue/drawer';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <DrawerBackdrop
    :class="cn('fixed inset-0 z-50 m-0 bg-black/80', props.class)"
  />
</template>

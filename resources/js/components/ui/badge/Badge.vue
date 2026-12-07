<script setup lang="ts">
import type { BadgeVariants } from '.';
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';

import { badgeVariants } from '.';

const props = defineProps<{
  variant?: BadgeVariants['variant'];
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <div
    data-slot="badge"
    :class="cn(badgeVariants({ variant: props.variant }), props.class)"
  >
    <slot />
  </div>
</template>

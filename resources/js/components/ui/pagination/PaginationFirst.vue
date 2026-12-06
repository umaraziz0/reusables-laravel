<script setup lang="ts">
import type { ButtonVariants } from '@/components/ui/button';
import type { HTMLAttributes } from 'vue';

import { ChevronsLeftIcon } from '@lucide/vue';
import { PaginationFirst } from '@ui-sdk/vue/pagination';
import { cn } from 'cn';

import { buttonVariants } from '@/components/ui/button';

const props = withDefaults(
  defineProps<{
    size?: ButtonVariants['size'];
    class?: HTMLAttributes['class'];
  }>(),
  {
    size: 'default',
  },
);
</script>

<template>
  <PaginationFirst
    data-slot="pagination-first"
    aria-label="First page"
    :class="
      cn(
        buttonVariants({ variant: 'ghost', size }),
        'gap-1 px-2.5 sm:pr-2.5 data-disabled:pointer-events-none data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <slot>
      <ChevronsLeftIcon />
      <span class="hidden sm:block">First</span>
    </slot>
  </PaginationFirst>
</template>

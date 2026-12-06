<script setup lang="ts">
import type { ButtonVariants } from '@/components/ui/button';
import type { HTMLAttributes } from 'vue';

import { ChevronRightIcon } from '@lucide/vue';
import { PaginationNext } from '@ui-sdk/vue/pagination';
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
  <PaginationNext
    data-slot="pagination-next"
    aria-label="Next page"
    :class="
      cn(
        buttonVariants({ variant: 'ghost', size }),
        'gap-1 px-2.5 sm:pr-2.5 data-disabled:pointer-events-none data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <slot>
      <span class="hidden sm:block">Next</span>
      <ChevronRightIcon />
    </slot>
  </PaginationNext>
</template>

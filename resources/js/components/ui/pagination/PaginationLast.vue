<script setup lang="ts">
import type { ButtonVariants } from '@/components/ui/button';
import type { HTMLAttributes } from 'vue';

import { ChevronsRightIcon } from '@lucide/vue';
import { PaginationLast } from '@ui-sdk/vue/pagination';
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
  <PaginationLast
    data-slot="pagination-last"
    aria-label="Last page"
    :class="
      cn(
        buttonVariants({ variant: 'ghost', size }),
        'gap-1 px-2.5 sm:pr-2.5 data-disabled:pointer-events-none data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <slot>
      <span class="hidden sm:block">Last</span>
      <ChevronsRightIcon />
    </slot>
  </PaginationLast>
</template>

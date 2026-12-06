<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { MoreHorizontal } from '@lucide/vue';
import { PaginationEllipsis } from '@ui-sdk/vue/pagination';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <PaginationEllipsis
    data-slot="pagination-ellipsis"
    :class="cn('flex size-9 items-center justify-center', props.class)"
  >
    <slot>
      <MoreHorizontal class="size-4" />
    </slot>
  </PaginationEllipsis>
</template>

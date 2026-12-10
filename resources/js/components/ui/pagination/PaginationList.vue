<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PaginationList } from '@ui-sdk/vue/pagination';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <PaginationList
    :class="
      cn(
        'flex flex-row items-center gap-1 max-sm:[&>li:has([data-slot=pagination-ellipsis])]:hidden max-sm:[&>li:has([data-slot=pagination-link]:not([data-current]))]:hidden',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </PaginationList>
</template>

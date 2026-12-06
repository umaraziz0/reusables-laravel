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
    data-slot="pagination-content"
    :class="cn('flex flex-row items-center gap-1', props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </PaginationList>
</template>

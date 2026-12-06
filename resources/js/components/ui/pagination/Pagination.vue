<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Pagination } from '@ui-sdk/vue/pagination';
import { cn } from 'cn';

const props = defineProps<{
  page?: number;
  class?: HTMLAttributes['class'];
}>();

const emits = defineEmits<{
  'update:page': [page: number];
}>();
</script>

<template>
  <Pagination
    data-slot="pagination"
    aria-label="Pagination"
    :page="page"
    :class="cn('mx-auto flex w-full justify-center', props.class)"
    @page-change="(page: number) => emits('update:page', page)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Pagination>
</template>

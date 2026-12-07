<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Pagination } from '@ui-sdk/vue/pagination';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <Pagination
    aria-label="Pagination"
    :class="cn('mx-auto flex w-full justify-center', props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Pagination>
</template>

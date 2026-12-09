<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FileInputList } from '@ui-sdk/vue/file-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FileInputList :class="cn('flex flex-col gap-2 empty:hidden', props.class)">
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </FileInputList>
</template>

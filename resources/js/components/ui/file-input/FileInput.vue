<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FileInput } from '@ui-sdk/vue/file-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FileInput :class="cn('flex flex-col gap-2', props.class)">
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </FileInput>
</template>

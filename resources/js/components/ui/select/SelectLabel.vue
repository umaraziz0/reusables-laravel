<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { SelectGroupLabel } from '@ui-sdk/vue/select';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <SelectGroupLabel
    :class="cn('px-2 py-1.5 text-xs text-muted-foreground', props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </SelectGroupLabel>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ComboboxItem } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

const props = defineProps<{
  value: unknown;
  label?: string;
  disabled?: boolean;
  index?: number;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <ComboboxItem
    data-slot="combobox-item"
    :value="value"
    :label="label"
    :disabled="disabled"
    :index="index"
    :class="
      cn(
        `relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground`,
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </ComboboxItem>
</template>

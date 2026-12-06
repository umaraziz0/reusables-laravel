<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { SearchIcon } from '@lucide/vue';
import { ComboboxInput } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <div
    data-slot="combobox-input-wrapper"
    class="flex h-9 items-center gap-2 border-b px-3"
  >
    <SearchIcon class="size-4 shrink-0 opacity-50" aria-hidden="true" />
    <ComboboxInput
      v-bind="$attrs"
      data-slot="combobox-input"
      :class="
        cn(
          'flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
          props.class,
        )
      "
    />
  </div>
</template>

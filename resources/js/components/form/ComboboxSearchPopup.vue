<script
  setup
  lang="ts"
  generic="
    T extends { value: string | number; label: string; disabled?: boolean }
  "
>
import type { UseVirtualRowsReturn } from '@/composables/useVirtualRows';

import { Check } from '@lucide/vue';

import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
} from '@/components/ui/combobox';

defineProps<{
  anchor: HTMLElement | SVGElement | null;
  rows: UseVirtualRowsReturn;
  // Rows are positioned absolutely, so every one must render at this height.
  itemHeight: number;
  searchLabel: string;
  searchPlaceholder: string;
  searchDescribedby?: string;
  emptyText: string;
}>();

defineSlots<{
  default: (scope: { item: T }) => unknown;
}>();
</script>

<template>
  <ComboboxContent :anchor="anchor" align="start">
    <ComboboxInput
      autofocus
      :placeholder="searchPlaceholder"
      :aria-label="searchLabel"
      :aria-describedby="searchDescribedby"
    />

    <ComboboxEmpty>{{ emptyText }}</ComboboxEmpty>

    <div
      :ref="rows.setScroller"
      class="max-h-72 overflow-y-auto p-1"
      @scroll="rows.onScroll"
    >
      <ComboboxList v-slot="{ state }" class="max-h-none overflow-visible p-0">
        <div
          class="relative"
          :style="{ height: `${state.items.length * itemHeight}px` }"
        >
          <ComboboxItem
            v-for="{ item, index } in rows.visibleRows(state.items as Array<T>)"
            :key="item.value"
            :value="item.value"
            :label="item.label"
            :disabled="item.disabled"
            :index="index"
            class="absolute inset-x-0"
            :style="{
              top: `${index * itemHeight}px`,
              height: `${itemHeight}px`,
            }"
          >
            <slot :item="item" />
            <ComboboxItemIndicator>
              <Check />
            </ComboboxItemIndicator>
          </ComboboxItem>
        </div>
      </ComboboxList>
    </div>
  </ComboboxContent>
</template>

<script setup lang="ts">
import type { SelectFieldOption } from './SelectField.vue';

import { Check } from '@lucide/vue';
import { useVirtualizer } from '@tanstack/vue-virtual';
import { computed } from 'vue';

import { ComboboxItem, ComboboxItemIndicator } from '@/components/ui/combobox';

// Rendered inside ComboboxList's slot, where ui-sdk's filtered items are
// available, so the virtualizer's count follows the search.
const props = defineProps<{
  options: Array<SelectFieldOption>;
  scroller: HTMLElement | null;
  itemHeight: number;
}>();

const virtualizer = useVirtualizer(
  computed(() => ({
    count: props.options.length,
    getScrollElement: () => props.scroller,
    estimateSize: () => props.itemHeight,
    overscan: 4,
    initialRect: { width: 0, height: 288 },
  })),
);

const scrollToIndex = (index: number): void => {
  if (index >= 0) {
    virtualizer.value.scrollToIndex(index);
  }
};

defineExpose({ scrollToIndex });
</script>

<template>
  <div class="relative" :style="{ height: `${virtualizer.getTotalSize()}px` }">
    <ComboboxItem
      v-for="row in virtualizer.getVirtualItems()"
      :key="options[row.index]!.value"
      :value="options[row.index]!.value"
      :label="options[row.index]!.label"
      :disabled="options[row.index]!.disabled"
      :index="row.index"
      class="absolute inset-x-0"
      :style="{ top: `${row.start}px`, height: `${row.size}px` }"
    >
      <span class="truncate">{{ options[row.index]!.label }}</span>
      <ComboboxItemIndicator>
        <Check />
      </ComboboxItemIndicator>
    </ComboboxItem>
  </div>
</template>

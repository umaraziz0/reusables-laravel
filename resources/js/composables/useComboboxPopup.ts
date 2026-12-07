import type { UseVirtualRowsReturn } from '@/composables/useVirtualRows';
import type { ComponentPublicInstance, Ref } from 'vue';

import { unrefElement } from '@vueuse/core';
import { computed, ref } from 'vue';

import { useVirtualRows } from '@/composables/useVirtualRows';

// Matches the scroller's `max-h-72` in ComboboxSearchPopup.vue.
const LIST_HEIGHT = 288;

export type UseComboboxPopupReturn = {
  query: Ref<string>;
  trigger: Ref<ComponentPublicInstance | null>;
  triggerElement: Ref<HTMLElement | SVGElement | null>;
  rows: UseVirtualRowsReturn;
  listeners: {
    openChange: (open: boolean) => void;
    openChangeComplete: (open: boolean) => void;
    highlight: (value: unknown, details: { index: number }) => void;
  };
};

// ui-sdk's "Input in the Popup" and "Virtualized" combobox patterns: clear the
// query on open, refocus the trigger on close, and scroll the highlighted row
// into view. Bind `listeners` to the Combobox with v-on.
export function useComboboxPopup(options: {
  itemHeight: () => number;
}): UseComboboxPopupReturn {
  const query = ref('');
  const trigger = ref<ComponentPublicInstance | null>(null);

  const triggerElement = computed(() => unrefElement(trigger) ?? null);

  const rows = useVirtualRows({
    rowHeight: options.itemHeight,
    viewportHeight: LIST_HEIGHT,
  });

  return {
    query,
    trigger,
    triggerElement,
    rows,
    listeners: {
      openChange: (open) => {
        if (open) {
          query.value = '';

          rows.reset();
        }
      },
      openChangeComplete: (open) => {
        if (!open) {
          triggerElement.value?.focus();
        }
      },
      highlight: (_value, { index }) => rows.reveal(index),
    },
  };
}

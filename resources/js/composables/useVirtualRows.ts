import type { ComponentPublicInstance, MaybeRefOrGetter } from 'vue';

import { ref, toValue } from 'vue';

// Rows rendered past each edge of the visible window.
const OVERSCAN = 4;

export type VirtualRow<T> = {
  item: T;
  // Position among all rows, which screen readers announce.
  index: number;
};

export type UseVirtualRowsReturn = {
  // Bind as the scroller's function ref: `:ref="setScroller"`.
  setScroller: (element: Element | ComponentPublicInstance | null) => void;
  onScroll: () => void;
  visibleRows: <T>(items: ReadonlyArray<T>) => Array<VirtualRow<T>>;
  reveal: (index: number) => void;
};

// Windows a list of fixed-height rows inside a scroller, so a long list
// renders only the rows near the scroll position.
export function useVirtualRows(
  rowHeight: MaybeRefOrGetter<number>,
): UseVirtualRowsReturn {
  let scroller: Element | null = null;
  const scrollTop = ref(0);
  const height = ref(0);

  function measure(): void {
    scrollTop.value = scroller?.scrollTop ?? 0;

    height.value = scroller?.clientHeight ?? 0;
  }

  function setScroller(
    element: Element | ComponentPublicInstance | null,
  ): void {
    scroller = element && !('$el' in element) ? element : null;

    measure();
  }

  function visibleRows<T>(items: ReadonlyArray<T>): Array<VirtualRow<T>> {
    const row = toValue(rowHeight);
    const start = Math.max(0, Math.floor(scrollTop.value / row) - OVERSCAN);

    const end = Math.min(
      items.length,
      Math.ceil((scrollTop.value + height.value) / row) + OVERSCAN,
    );

    return items
      .slice(start, end)
      .map((item, offset) => ({ item, index: start + offset }));
  }

  // Scrolls to a row that may not be rendered yet.
  function reveal(index: number): void {
    if (!scroller || index < 0) {
      return;
    }

    const row = toValue(rowHeight);
    const top = index * row;

    if (top < scroller.scrollTop) {
      scroller.scrollTop = top;
    } else if (top + row > scroller.scrollTop + scroller.clientHeight) {
      scroller.scrollTop = top + row - scroller.clientHeight;
    }
  }

  return { setScroller, onScroll: measure, visibleRows, reveal };
}

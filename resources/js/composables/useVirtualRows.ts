import type { ComponentPublicInstance, MaybeRefOrGetter } from 'vue';

import { ref, toValue } from 'vue';

export type UseVirtualRowsOptions = {
  /** Fixed height of every row, in pixels. */
  rowHeight: MaybeRefOrGetter<number>;
  /** Visible height of the scroller, in pixels. */
  viewportHeight: number;
  /** Rows rendered past each edge of the visible window. */
  overscan?: number;
};

export type VirtualRow<T> = {
  item: T;
  /** Position among all rows, which screen readers announce. */
  index: number;
};

export type UseVirtualRowsReturn = {
  // Pass to the scroller's function ref, `:ref="setScroller"`.
  setScroller: (element: Element | ComponentPublicInstance | null) => void;
  visibleRows: <T>(items: ReadonlyArray<T>) => Array<VirtualRow<T>>;
  onScroll: () => void;
  reveal: (index: number) => void;
  reset: () => void;
};

/**
 * Windows a list of fixed-height rows inside a scroller, so a long list
 * renders only the rows near the scroll position.
 */
export function useVirtualRows(
  options: UseVirtualRowsOptions,
): UseVirtualRowsReturn {
  const overscan = options.overscan ?? 4;
  const scroller = ref<Element | null>(null);
  const scrollTop = ref(0);

  function visibleRows<T>(items: ReadonlyArray<T>): Array<VirtualRow<T>> {
    const rowHeight = toValue(options.rowHeight);

    const start = Math.max(
      0,
      Math.floor(scrollTop.value / rowHeight) - overscan,
    );

    const end = Math.min(
      items.length,
      Math.ceil((scrollTop.value + options.viewportHeight) / rowHeight) +
        overscan,
    );

    return items
      .slice(start, end)
      .map((item, offset) => ({ item, index: start + offset }));
  }

  function onScroll(): void {
    scrollTop.value = scroller.value?.scrollTop ?? 0;
  }

  /**
   * Scrolls a row into view, since it may not be rendered yet.
   */
  function reveal(index: number): void {
    const element = scroller.value;

    if (!element || index < 0) {
      return;
    }

    const rowHeight = toValue(options.rowHeight);
    const top = index * rowHeight;

    if (top < element.scrollTop) {
      element.scrollTop = top;
    } else if (top + rowHeight > element.scrollTop + element.clientHeight) {
      element.scrollTop = top + rowHeight - element.clientHeight;
    }
  }

  function reset(): void {
    scrollTop.value = 0;
  }

  function setScroller(
    element: Element | ComponentPublicInstance | null,
  ): void {
    scroller.value = element && !('$el' in element) ? element : null;
  }

  return { setScroller, visibleRows, onScroll, reveal, reset };
}

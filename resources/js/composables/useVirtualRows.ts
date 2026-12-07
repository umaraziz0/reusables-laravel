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
  let observer: ResizeObserver | undefined;
  const scrollTop = ref(0);
  const height = ref(0);

  function onScroll(): void {
    scrollTop.value = scroller?.scrollTop ?? 0;
  }

  function setScroller(
    element: Element | ComponentPublicInstance | null,
  ): void {
    observer?.disconnect();

    scroller = element && !('$el' in element) ? element : null;

    onScroll();

    if (scroller) {
      // The popup lays out after the scroller mounts, so its height arrives later.
      observer ??= new ResizeObserver(() => {
        height.value = scroller?.clientHeight ?? 0;
      });

      observer.observe(scroller);
    }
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
    const element = scroller;

    if (!element || index < 0) {
      return;
    }

    const row = toValue(rowHeight);
    const top = index * row;

    if (top < element.scrollTop) {
      element.scrollTop = top;
    } else if (top + row > element.scrollTop + element.clientHeight) {
      element.scrollTop = top + row - element.clientHeight;
    }
  }

  return { setScroller, onScroll, visibleRows, reveal };
}

/**
 * Deterministic performance proxies for `*.perf.test.ts` files. They count
 * work (elements, renders) instead of timing it, so results don't depend on
 * the machine. See docs/adr/0002-component-performance-proxies.md.
 */

/**
 * Counts the elements under `root`, `document.body` by default, where
 * popups teleport.
 */
export function countElements(root: ParentNode = document.body): number {
  return root.querySelectorAll('*').length;
}

export interface RenderCounter {
  readonly count: number;
  /** Bind with `v-bind` or spread into `h()` props on the component to count. */
  readonly hooks: { onVnodeUpdated: () => void };
  reset: () => void;
}

/**
 * Counts re-renders of one component instance through its vnode hook,
 * which runs after every update the component performs.
 */
export function trackRenders(): RenderCounter {
  let count = 0;

  return {
    get count() {
      return count;
    },
    hooks: {
      onVnodeUpdated: () => {
        count += 1;
      },
    },
    reset: () => {
      count = 0;
    },
  };
}

/**
 * Builds `size` options with unique values and labels.
 */
export function manyOptions(
  size: number,
): Array<{ value: string; label: string }> {
  return Array.from({ length: size }, (_, index) => ({
    value: `option-${index}`,
    label: `Option ${index}`,
  }));
}

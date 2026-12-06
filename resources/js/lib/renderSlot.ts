import type { VNode } from 'vue';

import { Comment, Fragment, isVNode } from 'vue';

/**
 * Unwraps a `render` slot's output to its one element. A part binds its ref
 * to the component's root, and a fragment root hands it a text anchor.
 */
export function singleRoot(
  nodes: Array<VNode> | undefined,
): VNode | Array<VNode> | undefined {
  const elements = flatten(nodes ?? []).filter((node) => node.type !== Comment);

  return elements.length === 1 ? elements[0] : nodes;
}

function flatten(nodes: Array<VNode>): Array<VNode> {
  return nodes.flatMap((node) =>
    node.type === Fragment && Array.isArray(node.children)
      ? flatten(node.children.filter(isVNode))
      : [node],
  );
}

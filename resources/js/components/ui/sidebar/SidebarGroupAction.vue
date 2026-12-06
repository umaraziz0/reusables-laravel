<script setup lang="ts">
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed, useAttrs } from 'vue';

import { singleRoot } from '@/lib/renderSlot';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();

const slots = defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() => ({
  ...attrs,
  'data-slot': 'sidebar-group-action',
  'data-sidebar': 'group-action',
  class: cn(
    'absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
    'after:absolute after:-inset-2 md:after:hidden',
    'group-data-[collapsible=icon]:hidden',
    props.class,
  ),
}));

// Renders the caller's element as this component's root element.
const Render = () => singleRoot(slots.render?.({ props: rendered.value }));
</script>

<template>
  <Render v-if="$slots.render" />
  <button v-else v-bind="rendered">
    <slot />
  </button>
</template>

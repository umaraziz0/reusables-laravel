<script setup lang="ts">
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed, useAttrs } from 'vue';

import { singleRoot } from '@/lib/renderSlot';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md';
    isActive?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    size: 'md',
  },
);

const slots = defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() => ({
  ...attrs,
  'data-slot': 'sidebar-menu-sub-button',
  'data-sidebar': 'menu-sub-button',
  'data-size': props.size,
  'data-active': props.isActive,
  class: cn(
    'flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground ring-sidebar-ring outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground',
    'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
    props.size === 'sm' && 'text-xs',
    props.size === 'md' && 'text-sm',
    'group-data-[collapsible=icon]:hidden',
    props.class,
  ),
}));

// Renders the caller's element as this component's root element.
const Render = () => singleRoot(slots.render?.({ props: rendered.value }));
</script>

<template>
  <Render v-if="$slots.render" />
  <!-- oxlint-disable-next-line a11y/anchor-is-valid -- the caller passes `href` through `$attrs`, which `rendered` spreads. -->
  <a v-else v-bind="rendered">
    <slot />
  </a>
</template>

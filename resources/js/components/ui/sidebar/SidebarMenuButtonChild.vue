<script setup lang="ts">
import type { SidebarMenuButtonVariants } from '.';
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed, useAttrs } from 'vue';

import { singleRoot } from '@/lib/renderSlot';

import { sidebarMenuButtonVariants } from '.';

export interface SidebarMenuButtonProps {
  variant?: SidebarMenuButtonVariants['variant'];
  size?: SidebarMenuButtonVariants['size'];
  isActive?: boolean;
  class?: HTMLAttributes['class'];
}

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<SidebarMenuButtonProps>(), {
  variant: 'default',
  size: 'default',
});

const slots = defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() => ({
  ...attrs,
  'data-slot': 'sidebar-menu-button',
  'data-sidebar': 'menu-button',
  'data-size': props.size,
  'data-active': props.isActive,
  class: cn(
    sidebarMenuButtonVariants({ variant: props.variant, size: props.size }),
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

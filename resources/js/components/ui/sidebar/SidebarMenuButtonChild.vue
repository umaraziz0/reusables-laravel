<script setup lang="ts">
import type { SidebarMenuButtonVariants } from '.';
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed, mergeProps, useAttrs } from 'vue';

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

const props = withDefaults(
  defineProps<
    SidebarMenuButtonProps & {
      /** A parent part's props, like a tooltip trigger's, for the element this renders. */
      triggerProps?: Record<string, unknown>;
    }
  >(),
  {
    variant: 'default',
    size: 'default',
  },
);

defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() =>
  mergeProps(attrs, props.triggerProps ?? {}, {
    'data-slot': 'sidebar-menu-button',
    'data-sidebar': 'menu-button',
    'data-size': props.size,
    'data-active': props.isActive,
    class: cn(
      sidebarMenuButtonVariants({ variant: props.variant, size: props.size }),
      props.class,
    ),
  }),
);
</script>

<template>
  <slot v-if="$slots.render" name="render" :props="rendered" />
  <button v-else v-bind="rendered">
    <slot />
  </button>
</template>

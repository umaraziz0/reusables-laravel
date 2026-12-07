<script setup lang="ts">
import type { SidebarMenuButtonVariants } from '.';
import type { InertiaLinkProps } from '@inertiajs/vue3';
import type { HTMLAttributes, VNode } from 'vue';

import { Link } from '@inertiajs/vue3';
import { cn } from 'cn';
import { computed, mergeProps, useAttrs } from 'vue';

import { sidebarMenuButtonVariants } from '.';

export interface SidebarMenuButtonProps {
  variant?: SidebarMenuButtonVariants['variant'];
  size?: SidebarMenuButtonVariants['size'];
  isActive?: boolean;
  href?: InertiaLinkProps['href'];
  class?: HTMLAttributes['class'];
}

defineOptions({
  inheritAttrs: false,
});

const {
  variant = 'default',
  size = 'default',
  isActive,
  href,
  triggerProps,
  class: className,
} = defineProps<
  SidebarMenuButtonProps & {
    /** A tooltip trigger's props, for the element this renders. */
    triggerProps?: Record<string, unknown>;
  }
>();

defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() =>
  mergeProps(attrs, triggerProps ?? {}, {
    'data-slot': 'sidebar-menu-button',
    'data-sidebar': 'menu-button',
    'data-size': size,
    'data-active': isActive || undefined,
    class: cn(sidebarMenuButtonVariants({ variant, size }), className),
  }),
);
</script>

<template>
  <slot v-if="$slots.render" name="render" :props="rendered" />
  <Link v-else-if="href" :href="href" v-bind="rendered">
    <slot />
  </Link>
  <button v-else type="button" v-bind="rendered">
    <slot />
  </button>
</template>

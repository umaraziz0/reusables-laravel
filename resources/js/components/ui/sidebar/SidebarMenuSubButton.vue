<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';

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
</script>

<template>
  <!-- oxlint-disable-next-line a11y/anchor-is-valid -- the caller passes `href` as a fallthrough attribute. -->
  <a
    data-slot="sidebar-menu-sub-button"
    data-sidebar="menu-sub-button"
    :data-size="size"
    :data-active="isActive || undefined"
    :class="
      cn(
        'flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground ring-sidebar-ring outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground',
        'data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground',
        size === 'sm' && 'text-xs',
        size === 'md' && 'text-sm',
        'group-data-[collapsible=icon]:hidden',
        props.class,
      )
    "
  >
    <slot />
  </a>
</template>

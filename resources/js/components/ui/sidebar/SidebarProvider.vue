<script setup lang="ts">
import type { HTMLAttributes, Ref } from 'vue';

import { useShortcut } from '@ui-sdk/vue/shortcuts';
import { defaultDocument, useMediaQuery, useVModel } from '@vueuse/core';
import { cn } from 'cn';
import { computed, ref } from 'vue';

import {
  provideSidebarContext,
  SIDEBAR_COOKIE_MAX_AGE,
  SIDEBAR_COOKIE_NAME,
  SIDEBAR_KEYBOARD_SHORTCUT,
  SIDEBAR_WIDTH,
  SIDEBAR_WIDTH_ICON,
} from './utils';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    defaultOpen?: boolean;
    open?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    defaultOpen: !defaultDocument?.cookie.includes(
      `${SIDEBAR_COOKIE_NAME}=false`,
    ),
    open: undefined,
  },
);

const emits = defineEmits<{
  'update:open': [open: boolean];
}>();

const isMobile = useMediaQuery('(max-width: 768px)');
const openMobile = ref(false);

const open = useVModel(props, 'open', emits, {
  defaultValue: props.defaultOpen ?? false,
  passive: (props.open === undefined) as false,
}) as Ref<boolean>;

const setOpen = (value: boolean) => {
  open.value = value; // emits('update:open', value)

  // This sets the cookie to keep the sidebar state.
  document.cookie = `${SIDEBAR_COOKIE_NAME}=${open.value}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
};

const setOpenMobile = (value: boolean) => {
  openMobile.value = value;
};

// Helper to toggle the sidebar.
const toggleSidebar = () => {
  return isMobile.value
    ? setOpenMobile(!openMobile.value)
    : setOpen(!open.value);
};

// Cmd+B on Apple devices, Ctrl+B elsewhere.
useShortcut(SIDEBAR_KEYBOARD_SHORTCUT, toggleSidebar, {
  description: 'Toggle sidebar',
});

// We add a state so that we can do data-state="expanded" or "collapsed".
// This makes it easier to style the sidebar with Tailwind classes.
const state = computed(() => (open.value ? 'expanded' : 'collapsed'));

provideSidebarContext({
  state,
  open,
  setOpen,
  isMobile,
  openMobile,
  setOpenMobile,
  toggleSidebar,
});
</script>

<template>
  <div
    data-slot="sidebar-wrapper"
    :style="{
      '--sidebar-width': SIDEBAR_WIDTH,
      '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
    }"
    :class="
      cn(
        'group/sidebar-wrapper flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar',
        props.class,
      )
    "
    v-bind="$attrs"
  >
    <slot />
  </div>
</template>

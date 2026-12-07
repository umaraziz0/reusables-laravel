<script setup lang="ts">
import type { SidebarMenuButtonProps } from './SidebarMenuButtonChild.vue';
import type { Component, VNode } from 'vue';

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import SidebarMenuButtonChild from './SidebarMenuButtonChild.vue';
import { useSidebar } from './utils';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<
  SidebarMenuButtonProps & {
    tooltip?: string | Component;
  }
>();

defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const { isMobile, state } = useSidebar();
</script>

<template>
  <SidebarMenuButtonChild
    v-if="!tooltip"
    v-bind="$attrs"
    :variant="variant"
    :size="size"
    :is-active="isActive"
    :href="href"
    :class="props.class"
  >
    <template v-if="$slots.render" #render="{ props: renderProps }">
      <slot name="render" :props="renderProps" />
    </template>
    <slot />
  </SidebarMenuButtonChild>

  <Tooltip v-else :disabled="state !== 'collapsed' || isMobile">
    <TooltipTrigger>
      <template #render="{ props: triggerProps }">
        <SidebarMenuButtonChild
          v-bind="$attrs"
          :variant="variant"
          :size="size"
          :is-active="isActive"
          :href="href"
          :class="props.class"
          :trigger-props="triggerProps"
        >
          <template v-if="$slots.render" #render="{ props: renderProps }">
            <slot name="render" :props="renderProps" />
          </template>
          <slot />
        </SidebarMenuButtonChild>
      </template>
    </TooltipTrigger>
    <TooltipContent side="right" align="center">
      <template v-if="typeof tooltip === 'string'">
        {{ tooltip }}
      </template>
      <component :is="tooltip" v-else />
    </TooltipContent>
  </Tooltip>
</template>

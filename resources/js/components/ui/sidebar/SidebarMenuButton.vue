<script setup lang="ts">
import type { SidebarMenuButtonProps } from './SidebarMenuButtonChild.vue';
import type { RenderSlotProps } from '@/types/ui';
import type { Component, VNode } from 'vue';

import { reactiveOmit } from '@vueuse/core';
import { mergeProps } from 'vue';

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

const props = withDefaults(
  defineProps<
    SidebarMenuButtonProps & {
      tooltip?: string | Component;
    }
  >(),
  {
    variant: 'default',
    size: 'default',
  },
);

defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: RenderSlotProps }) => Array<VNode>;
}>();

const { isMobile, state } = useSidebar();

const delegatedProps = reactiveOmit(props, 'tooltip');
</script>

<template>
  <SidebarMenuButtonChild
    v-if="!tooltip"
    v-bind="{ ...delegatedProps, ...$attrs }"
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
          v-bind="mergeProps(delegatedProps, $attrs, triggerProps)"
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

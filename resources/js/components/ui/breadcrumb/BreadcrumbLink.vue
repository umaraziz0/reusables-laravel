<script lang="ts" setup>
import type { RenderSlotProps } from '@/types/ui';
import type { HTMLAttributes, VNode } from 'vue';

import { computed, useAttrs } from 'vue';

import { cn } from '@/lib/utils';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{ class?: HTMLAttributes['class'] }>();

const slots = defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: RenderSlotProps }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() => ({
  ...attrs,
  'data-slot': 'breadcrumb-link',
  class: cn('transition-colors hover:text-foreground', props.class),
}));

// Renders the caller's element as this component's root element.
const Render = () => slots.render?.({ props: rendered.value });
</script>

<template>
  <Render v-if="$slots.render" />
  <!-- oxlint-disable-next-line a11y/anchor-is-valid -- the caller passes `href` through `$attrs`, which `rendered` spreads. -->
  <a v-else v-bind="rendered">
    <slot />
  </a>
</template>

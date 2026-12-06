<script lang="ts" setup>
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed, useAttrs } from 'vue';

import { singleRoot } from '@/lib/renderSlot';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{ class?: HTMLAttributes['class'] }>();

const slots = defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() => ({
  ...attrs,
  'data-slot': 'breadcrumb-link',
  class: cn('transition-colors hover:text-foreground', props.class),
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

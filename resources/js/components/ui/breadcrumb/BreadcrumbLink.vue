<script lang="ts" setup>
import type { HTMLAttributes, VNode } from 'vue';

import { cn } from 'cn';
import { computed, useAttrs } from 'vue';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<{ class?: HTMLAttributes['class'] }>();

defineSlots<{
  default?: () => Array<VNode>;
  render?: (scope: { props: Record<string, unknown> }) => Array<VNode>;
}>();

const attrs = useAttrs();

const rendered = computed(() => ({
  ...attrs,
  'data-slot': 'breadcrumb-link',
  class: cn('transition-colors hover:text-foreground', props.class),
}));
</script>

<template>
  <slot v-if="$slots.render" name="render" :props="rendered" />
  <!-- oxlint-disable-next-line a11y/anchor-is-valid -- the caller passes `href` through `$attrs`, which `rendered` spreads. -->
  <a v-else v-bind="rendered">
    <slot />
  </a>
</template>

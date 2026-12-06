<script setup lang="ts">
import type { ButtonVariants } from '.';
import type { ButtonState } from '@ui-sdk/core/button';
import type { FunctionalComponent, HTMLAttributes, VNode } from 'vue';

import { Button as ButtonRoot } from '@ui-sdk/vue/button';
import { cn } from 'cn';

import { singleRoot } from '@/lib/renderSlot';

import { buttonVariants } from '.';

interface Props {
  variant?: ButtonVariants['variant'];
  size?: ButtonVariants['size'];
  class?: HTMLAttributes['class'];
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<Props>(), {
  // Like a native button, a Button inside a form submits it.
  type: 'submit',
});

interface RenderScope {
  props: Record<string, unknown>;
  state: ButtonState;
  children: FunctionalComponent;
}

const slots = defineSlots<{
  default?: (scope: { state: ButtonState }) => Array<VNode>;
  render?: (scope: RenderScope) => Array<VNode>;
}>();

// Renders the caller's element as the button's root element.
function Render(scope: RenderScope) {
  return singleRoot(slots.render?.(scope));
}
</script>

<template>
  <ButtonRoot
    :type="type"
    :data-variant="variant"
    :data-size="size"
    :class="cn(buttonVariants({ variant, size }), props.class)"
  >
    <template v-if="$slots.render" #render="scope">
      <Render v-bind="scope" />
    </template>
    <template #default="scope">
      <slot v-bind="scope" />
    </template>
  </ButtonRoot>
</template>

<script setup lang="ts">
import type { InputGroupVariants } from '.';
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';

import { inputGroupAddonVariants } from '.';

const props = withDefaults(
  defineProps<{
    align?: InputGroupVariants['align'];
    class?: HTMLAttributes['class'];
  }>(),
  {
    align: 'inline-start',
  },
);

function handleInputGroupAddonClick(e: MouseEvent) {
  const currentTarget = e.currentTarget as HTMLElement | null;
  const target = e.target as HTMLElement | null;

  if (target && target.closest('button')) {
    return;
  }

  if (currentTarget && currentTarget?.parentElement) {
    currentTarget.parentElement?.querySelector('input')?.focus();
  }
}
</script>

<template>
  <!-- oxlint-disable-next-line a11y/click-events-have-key-events, a11y/no-static-element-interactions -- the click only moves focus to the input for pointer users; keyboard users focus the input directly. -->
  <div
    role="group"
    data-slot="input-group-addon"
    :data-align="props.align"
    :class="cn(inputGroupAddonVariants({ align: props.align }), props.class)"
    @click="handleInputGroupAddonClick"
  >
    <slot />
  </div>
</template>

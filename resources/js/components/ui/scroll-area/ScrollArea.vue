<script setup lang="ts">
import type {
  ScrollAreaController,
  ScrollAreaType,
} from '@ui-sdk/vue/scroll-area';
import type { ComponentPublicInstance, HTMLAttributes } from 'vue';

import {
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollArea as ScrollAreaRoot,
  ScrollAreaViewport,
} from '@ui-sdk/vue/scroll-area';
import { cn } from 'cn';
import { computed, ref } from 'vue';

import ScrollBar from './ScrollBar.vue';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    orientation?: 'vertical' | 'horizontal' | 'both';
    type?: ScrollAreaType;
    scrollHideDelay?: number;
    stickToEnd?: boolean;
    controller?: ScrollAreaController;
    /** Fades the edges that have more to scroll to. Set `--scroll-area-fade` when the surface behind isn't `--background`. */
    fade?: boolean;
    nativeScrollbars?: boolean;
    class?: HTMLAttributes['class'];
    viewportClass?: HTMLAttributes['class'];
    contentClass?: HTMLAttributes['class'];
  }>(),
  {
    orientation: 'vertical',
    type: undefined,
    scrollHideDelay: undefined,
    controller: undefined,
  },
);

const viewport = ref<ComponentPublicInstance | null>(null);

const scrollsVertically = computed(() => props.orientation !== 'horizontal');

const scrollsHorizontally = computed(() => props.orientation !== 'vertical');

/** The element that scrolls, for code that measures it, such as a virtualizer. */
const viewportElement = computed<HTMLElement | null>(
  () => viewport.value?.$el ?? null,
);

defineExpose({ viewportElement });
</script>

<template>
  <ScrollAreaRoot
    :type="type"
    :scroll-hide-delay="scrollHideDelay"
    :stick-to-end="stickToEnd"
    :controller="controller"
    :class="
      cn(
        'relative flex flex-col overflow-hidden has-[[data-slot=scroll-area-viewport]:focus-visible]:border-ring',
        props.class,
      )
    "
  >
    <template #default="{ state }">
      <ScrollAreaViewport
        ref="viewport"
        v-bind="$attrs"
        :class="
          cn(
            'size-full min-h-0 rounded-[inherit] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
            viewportClass,
          )
        "
      >
        <ScrollAreaContent :class="contentClass">
          <slot :state="state" />
        </ScrollAreaContent>
      </ScrollAreaViewport>

      <template v-if="fade">
        <div
          v-if="scrollsVertically"
          data-slot="scroll-area-fade"
          data-edge="top"
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 top-0 h-[min(2rem,var(--scroll-area-overflow-y-start))] bg-linear-to-b from-[var(--scroll-area-fade,var(--background))] to-transparent [--scroll-area-overflow-y-start:inherit]"
        />
        <div
          v-if="scrollsVertically"
          data-slot="scroll-area-fade"
          data-edge="bottom"
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-[min(2rem,var(--scroll-area-overflow-y-end))] bg-linear-to-t from-[var(--scroll-area-fade,var(--background))] to-transparent [--scroll-area-overflow-y-end:inherit]"
        />
        <div
          v-if="scrollsHorizontally"
          data-slot="scroll-area-fade"
          data-edge="start"
          aria-hidden="true"
          class="pointer-events-none absolute inset-y-0 start-0 w-[min(2rem,var(--scroll-area-overflow-x-start))] bg-linear-to-r from-[var(--scroll-area-fade,var(--background))] to-transparent [--scroll-area-overflow-x-start:inherit] rtl:bg-linear-to-l"
        />
        <div
          v-if="scrollsHorizontally"
          data-slot="scroll-area-fade"
          data-edge="end"
          aria-hidden="true"
          class="pointer-events-none absolute inset-y-0 end-0 w-[min(2rem,var(--scroll-area-overflow-x-end))] bg-linear-to-l from-[var(--scroll-area-fade,var(--background))] to-transparent [--scroll-area-overflow-x-end:inherit] rtl:bg-linear-to-r"
        />
      </template>

      <template v-if="!nativeScrollbars">
        <ScrollBar v-if="scrollsVertically" orientation="vertical" />
        <ScrollBar v-if="scrollsHorizontally" orientation="horizontal" />
        <ScrollAreaCorner v-if="orientation === 'both'" />
      </template>

      <slot name="overlay" :state="state" />
    </template>
  </ScrollAreaRoot>
</template>

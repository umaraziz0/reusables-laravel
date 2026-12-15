<script setup lang="ts">
import type { ImageSource } from './imageSource';
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { BREAKPOINT_REMS } from './imageSource';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    src: string;
    /** Describes the image. Pass an empty string when it is decorative. */
    alt: string;
    /** The size to show in pixels, in the file's proportions, so the browser can reserve its space. */
    width: number;
    height: number;
    /** Loads the image right away, for one that is visible when the page opens. */
    priority?: boolean;
    /** Other files for larger screens. `src` covers screens below the smallest one. */
    sources?: Array<ImageSource>;
    class?: HTMLAttributes['class'];
  }>(),
  { sources: () => [] },
);

/** The browser uses the first source that matches, so the widest goes first. */
const orderedSources = computed(() =>
  props.sources
    .map((source) => ({
      media: `(min-width: ${BREAKPOINT_REMS[source.from]}rem)`,
      minWidth: BREAKPOINT_REMS[source.from],
      // A space ends the URL in a srcset.
      srcset: source.srcset ?? source.src.replaceAll(' ', '%20'),
      sizes: source.sizes,
      width: source.width,
      height: source.height,
    }))
    .toSorted((first, second) => second.minWidth - first.minWidth),
);

/** `loading` comes before `src` so a lazy image never starts loading early. */
const imageAttributes = computed(() => ({
  loading: props.priority ? ('eager' as const) : ('lazy' as const),
  decoding: props.priority ? undefined : ('async' as const),
  fetchpriority: props.priority ? ('high' as const) : undefined,
  width: props.width,
  height: props.height,
  src: props.src,
}));

/**
 * The picture has no box, so the img sizes against the parent. It inherits the
 * margin that a parent's `space-y-*` sets on the picture.
 */
const pictureImageClass = computed(() => cn('m-[inherit]', props.class));
</script>

<template>
  <picture v-if="orderedSources.length > 0" class="contents">
    <source
      v-for="source in orderedSources"
      :key="source.media"
      :media="source.media"
      :srcset="source.srcset"
      :sizes="source.sizes"
      :width="source.width"
      :height="source.height"
    />
    <img
      data-slot="image"
      :alt="alt"
      v-bind="{ ...imageAttributes, ...$attrs }"
      :class="pictureImageClass"
    />
  </picture>
  <img
    v-else
    data-slot="image"
    :alt="alt"
    v-bind="{ ...imageAttributes, ...$attrs }"
    :class="props.class"
  />
</template>

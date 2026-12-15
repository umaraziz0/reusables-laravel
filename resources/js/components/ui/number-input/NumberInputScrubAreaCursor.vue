<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { MoveHorizontalIcon } from '@lucide/vue';
import { NumberInputScrubAreaCursor } from '@ui-sdk/vue/number-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NumberInputScrubAreaCursor
    :class="
      cn(
        'pointer-events-none z-50 text-foreground drop-shadow-sm [&_svg]:-mt-2.5 [&_svg]:-ml-2.5 [&_svg]:size-5',
        props.class,
      )
    "
  >
    <slot>
      <MoveHorizontalIcon aria-hidden="true" />
    </slot>
  </NumberInputScrubAreaCursor>
</template>

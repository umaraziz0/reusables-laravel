<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { XIcon } from '@lucide/vue';
import { InputClear } from '@ui-sdk/vue/input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <InputClear
    :class="
      cn(
        'inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-3.5',
        props.class,
      )
    "
  >
    <slot>
      <XIcon aria-hidden="true" />
    </slot>
  </InputClear>
</template>

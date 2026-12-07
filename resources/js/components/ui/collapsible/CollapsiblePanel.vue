<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CollapsiblePanel } from '@ui-sdk/vue/collapsible';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <CollapsiblePanel
    class="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
  >
    <div
      :class="
        cn(
          'border-t border-border px-4 py-3 text-sm text-muted-foreground',
          props.class,
        )
      "
    >
      <slot />
    </div>
  </CollapsiblePanel>
</template>

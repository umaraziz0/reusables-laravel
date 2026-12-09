<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { XIcon } from '@lucide/vue';
import { FileInputItemRemove } from '@ui-sdk/vue/file-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FileInputItemRemove
    v-slot="{ state }"
    :class="
      cn(
        'ms-auto -me-1.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
        props.class,
      )
    "
  >
    <slot :state="state">
      <XIcon aria-hidden="true" />
    </slot>
  </FileInputItemRemove>
</template>

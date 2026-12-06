<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ComboboxGroup, ComboboxGroupLabel } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

const props = defineProps<{
  heading?: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <ComboboxGroup
    data-slot="combobox-group"
    :class="cn('overflow-hidden p-1 text-foreground', props.class)"
  >
    <ComboboxGroupLabel
      v-if="heading"
      class="px-2 py-1.5 text-xs font-medium text-muted-foreground"
    >
      {{ heading }}
    </ComboboxGroupLabel>
    <slot />
  </ComboboxGroup>
</template>

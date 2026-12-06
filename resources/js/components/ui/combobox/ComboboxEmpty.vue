<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ComboboxEmpty } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <ComboboxEmpty
    data-slot="combobox-empty"
    :class="
      cn('text-center text-sm data-empty:py-6 data-loading:py-6', props.class)
    "
  >
    <slot />
  </ComboboxEmpty>
</template>

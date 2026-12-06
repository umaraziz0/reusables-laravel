<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ComboboxItemIndicator } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <ComboboxItemIndicator
    data-slot="combobox-item-indicator"
    :class="cn('ml-auto', props.class)"
  >
    <slot />
  </ComboboxItemIndicator>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ComboboxSeparator } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <ComboboxSeparator
    data-slot="combobox-separator"
    :class="cn('-mx-1 h-px bg-border', props.class)"
  />
</template>

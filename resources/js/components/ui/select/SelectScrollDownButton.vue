<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ChevronDown } from '@lucide/vue';
import { SelectScrollDownArrow } from '@ui-sdk/vue/select';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <SelectScrollDownArrow
    :class="
      cn('flex cursor-default items-center justify-center py-1', props.class)
    "
  >
    <slot>
      <ChevronDown class="size-4" />
    </slot>
  </SelectScrollDownArrow>
</template>

<script setup lang="ts">
import type { DatePickerValue } from '@ui-sdk/vue/date-picker';
import type { HTMLAttributes } from 'vue';

import { DatePickerPreset } from '@ui-sdk/vue/date-picker';
import { cn } from 'cn';

import { buttonVariants } from '@/components/ui/button';

const props = defineProps<{
  value: DatePickerValue;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <DatePickerPreset
    :value="value"
    :class="
      cn(
        buttonVariants({ variant: 'ghost', size: 'sm' }),
        'justify-start font-normal data-selected:bg-accent data-selected:text-accent-foreground',
        props.class,
      )
    "
  >
    <slot />
  </DatePickerPreset>
</template>

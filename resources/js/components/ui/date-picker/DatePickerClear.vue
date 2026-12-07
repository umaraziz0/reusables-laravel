<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { XIcon } from '@lucide/vue';
import { DatePickerClear } from '@ui-sdk/vue/date-picker';
import { cn } from 'cn';

import { buttonVariants } from '@/components/ui/button';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <DatePickerClear
    :class="
      cn(
        buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
        'text-muted-foreground data-empty:hidden',
        props.class,
      )
    "
  >
    <slot>
      <XIcon aria-hidden="true" />
      <span class="sr-only">Clear</span>
    </slot>
  </DatePickerClear>
</template>

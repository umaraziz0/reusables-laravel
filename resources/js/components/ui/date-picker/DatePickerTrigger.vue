<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CalendarIcon } from '@lucide/vue';
import { DatePickerTrigger } from '@ui-sdk/vue/date-picker';
import { cn } from 'cn';

import { buttonVariants } from '@/components/ui/button';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <DatePickerTrigger
    :class="
      cn(
        buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
        'text-muted-foreground data-disabled:pointer-events-none data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <slot>
      <CalendarIcon aria-hidden="true" />
    </slot>
  </DatePickerTrigger>
</template>

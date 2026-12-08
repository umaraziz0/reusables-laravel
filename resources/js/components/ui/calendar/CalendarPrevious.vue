<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ChevronLeft } from '@lucide/vue';
import { CalendarPrevious } from '@ui-sdk/vue/calendar';
import { cn } from 'cn';

import { buttonVariants } from '@/components/ui/button';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <CalendarPrevious
    :class="
      cn(
        buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
        'size-8 data-disabled:pointer-events-none data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <slot>
      <ChevronLeft aria-hidden="true" />
    </slot>
  </CalendarPrevious>
</template>

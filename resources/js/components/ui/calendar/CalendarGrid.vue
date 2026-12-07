<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CalendarGrid } from '@ui-sdk/vue/calendar';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <CalendarGrid :class="cn('border-collapse select-none', props.class)">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </CalendarGrid>
</template>

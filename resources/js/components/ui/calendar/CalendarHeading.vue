<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { CalendarHeading } from '@ui-sdk/vue/calendar';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <CalendarHeading
    :class="cn('flex-1 text-center text-sm font-medium', props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </CalendarHeading>
</template>

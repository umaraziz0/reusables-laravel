<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { DatePickerHint } from '@ui-sdk/vue/date-picker';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <DatePickerHint :class="cn('text-sm text-muted-foreground', props.class)">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </DatePickerHint>
</template>

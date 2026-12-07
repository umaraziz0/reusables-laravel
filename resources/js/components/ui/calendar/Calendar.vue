<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Calendar } from '@ui-sdk/vue/calendar';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <Calendar :class="cn('w-fit p-3', props.class)">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Calendar>
</template>

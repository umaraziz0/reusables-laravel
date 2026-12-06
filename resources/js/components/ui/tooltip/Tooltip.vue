<script setup lang="ts">
import { Tooltip } from '@ui-sdk/vue/tooltip';

withDefaults(
  defineProps<{
    delay?: number;
  }>(),
  {
    delay: 0,
  },
);
</script>

<template>
  <Tooltip :delay="delay">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Tooltip>
</template>

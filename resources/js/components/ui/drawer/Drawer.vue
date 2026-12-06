<script setup lang="ts">
import { Drawer } from '@ui-sdk/vue/drawer';

withDefaults(
  defineProps<{
    side?: 'top' | 'right' | 'bottom' | 'left' | 'start' | 'end';
  }>(),
  {
    side: 'right',
  },
);
</script>

<template>
  <Drawer :side="side">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Drawer>
</template>

<script setup lang="ts">
import type { SheetSide } from '.';

import { Drawer } from '@ui-sdk/vue/drawer';
import { provide, toRef } from 'vue';

import { SheetSideKey } from '.';

const props = withDefaults(
  defineProps<{
    side?: SheetSide;
  }>(),
  {
    side: 'right',
  },
);

provide(SheetSideKey, toRef(props, 'side'));
</script>

<template>
  <Drawer :side="side">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Drawer>
</template>

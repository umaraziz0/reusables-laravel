<script setup lang="ts">
import { DrawerClose } from '@ui-sdk/vue/drawer';
</script>

<template>
  <DrawerClose>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </DrawerClose>
</template>

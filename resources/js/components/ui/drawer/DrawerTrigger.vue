<script setup lang="ts">
import { DrawerTrigger } from '@ui-sdk/vue/drawer';
</script>

<template>
  <DrawerTrigger>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </DrawerTrigger>
</template>

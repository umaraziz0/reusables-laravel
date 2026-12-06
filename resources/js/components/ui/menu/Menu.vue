<script setup lang="ts">
import { Menu } from '@ui-sdk/vue/menu';
</script>

<template>
  <Menu>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Menu>
</template>

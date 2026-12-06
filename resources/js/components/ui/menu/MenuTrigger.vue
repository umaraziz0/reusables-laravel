<script setup lang="ts">
import { MenuTrigger } from '@ui-sdk/vue/menu';
</script>

<template>
  <MenuTrigger>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </MenuTrigger>
</template>

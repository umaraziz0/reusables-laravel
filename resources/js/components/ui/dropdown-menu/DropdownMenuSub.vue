<script setup lang="ts">
import { MenuSub } from '@ui-sdk/vue/menu';
</script>

<template>
  <MenuSub>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </MenuSub>
</template>

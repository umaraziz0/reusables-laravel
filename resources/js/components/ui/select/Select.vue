<script setup lang="ts">
import { Select } from '@ui-sdk/vue/select';
</script>

<template>
  <Select>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Select>
</template>

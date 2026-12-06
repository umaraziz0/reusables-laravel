<script setup lang="ts">
import { SelectItemText } from '@ui-sdk/vue/select';
</script>

<template>
  <SelectItemText>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </SelectItemText>
</template>

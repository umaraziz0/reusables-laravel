<script setup lang="ts">
import { SelectValue } from '@ui-sdk/vue/select';
</script>

<template>
  <SelectValue>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </SelectValue>
</template>

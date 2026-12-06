<script setup lang="ts">
import { ComboboxValue } from '@ui-sdk/vue/combobox';
</script>

<template>
  <ComboboxValue>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </ComboboxValue>
</template>

<script setup lang="ts">
import { ComboboxTrigger } from '@ui-sdk/vue/combobox';
</script>

<template>
  <ComboboxTrigger>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </ComboboxTrigger>
</template>

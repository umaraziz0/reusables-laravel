<script setup lang="ts">
import { ComboboxValue } from '@ui-sdk/vue/combobox';
</script>

<template>
  <ComboboxValue data-slot="combobox-value">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </ComboboxValue>
</template>

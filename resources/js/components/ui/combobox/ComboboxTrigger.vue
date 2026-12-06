<script setup lang="ts">
import { ComboboxTrigger } from '@ui-sdk/vue/combobox';
</script>

<template>
  <ComboboxTrigger data-slot="combobox-trigger">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </ComboboxTrigger>
</template>

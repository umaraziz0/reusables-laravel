<script setup lang="ts">
import { Combobox } from '@ui-sdk/vue/combobox';
</script>

<template>
  <Combobox>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Combobox>
</template>

<script setup lang="ts">
import { SelectGroup } from '@ui-sdk/vue/select';
</script>

<template>
  <SelectGroup>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </SelectGroup>
</template>

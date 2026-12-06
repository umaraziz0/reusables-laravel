<script setup lang="ts">
import { Collapsible } from '@ui-sdk/vue/collapsible';
</script>

<template>
  <Collapsible>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Collapsible>
</template>

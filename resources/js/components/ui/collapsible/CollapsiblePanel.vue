<script setup lang="ts">
import { CollapsiblePanel } from '@ui-sdk/vue/collapsible';
</script>

<template>
  <CollapsiblePanel>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </CollapsiblePanel>
</template>

<script setup lang="ts">
import { CollapsibleTrigger } from '@ui-sdk/vue/collapsible';
</script>

<template>
  <CollapsibleTrigger>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </CollapsibleTrigger>
</template>

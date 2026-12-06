<script setup lang="ts">
import { TooltipTrigger } from '@ui-sdk/vue/tooltip';
</script>

<template>
  <TooltipTrigger>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </TooltipTrigger>
</template>

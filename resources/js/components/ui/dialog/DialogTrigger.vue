<script setup lang="ts">
import { DialogTrigger } from '@ui-sdk/vue/dialog';
</script>

<template>
  <DialogTrigger>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </DialogTrigger>
</template>

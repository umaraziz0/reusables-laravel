<script setup lang="ts">
import { DialogClose } from '@ui-sdk/vue/dialog';
</script>

<template>
  <DialogClose>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </DialogClose>
</template>

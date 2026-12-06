<script setup lang="ts">
import { Dialog } from '@ui-sdk/vue/dialog';
</script>

<template>
  <Dialog>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Dialog>
</template>

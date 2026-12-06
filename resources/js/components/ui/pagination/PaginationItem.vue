<script setup lang="ts">
import { PaginationItem } from '@ui-sdk/vue/pagination';
</script>

<template>
  <PaginationItem data-slot="pagination-item">
    <slot />
  </PaginationItem>
</template>

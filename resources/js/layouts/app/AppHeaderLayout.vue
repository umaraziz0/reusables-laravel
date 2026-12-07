<script setup lang="ts">
import type { BreadcrumbItem } from '@/types';

import AppContent from '@/components/AppContent.vue';
import AppHeader from '@/components/AppHeader.vue';
import AppShell from '@/components/AppShell.vue';
import { ToastRegion } from '@/components/ui/toast';

type Props = {
  breadcrumbs?: Array<BreadcrumbItem>;
};

withDefaults(defineProps<Props>(), {
  breadcrumbs: () => [],
});
</script>

<template>
  <AppShell variant="header">
    <AppHeader :breadcrumbs="breadcrumbs" />
    <AppContent variant="header">
      <slot />
    </AppContent>
    <ToastRegion />
  </AppShell>
</template>

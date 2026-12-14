<script setup lang="ts">
import type { BreadcrumbItemType } from '@/types';

import AppearanceSwitcher from '@/components/AppearanceSwitcher.vue';
import Breadcrumbs from '@/components/Breadcrumbs.vue';
import { SidebarTrigger } from '@/components/ui/sidebar';

withDefaults(
  defineProps<{
    breadcrumbs?: Array<BreadcrumbItemType>;
  }>(),
  {
    breadcrumbs: () => [],
  },
);
</script>

<template>
  <header
    class="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border/70 px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4"
  >
    <div class="flex min-w-0 items-center gap-2">
      <SidebarTrigger class="-ml-1 shrink-0" />
      <template v-if="breadcrumbs && breadcrumbs.length > 0">
        <Breadcrumbs
          :breadcrumbs="breadcrumbs"
          class="min-w-0 [&_[data-slot=breadcrumb-item]:last-child]:min-w-0 [&_[data-slot=breadcrumb-list]]:flex-nowrap [&_[data-slot=breadcrumb-page]]:truncate"
        />
      </template>
    </div>

    <AppearanceSwitcher class="shrink-0" label-class="max-sm:sr-only" />
  </header>
</template>

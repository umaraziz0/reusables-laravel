<script setup lang="ts">
import type { NavItem } from '@/types';

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { toUrl } from '@/lib/utils';

type Props = {
  items: Array<NavItem>;
  class?: string;
};

defineProps<Props>();
</script>

<template>
  <SidebarGroup
    :class="`group-data-[collapsible=icon]:p-0 ${$props.class || ''}`"
  >
    <SidebarGroupContent>
      <SidebarMenu>
        <SidebarMenuItem v-for="item in items" :key="item.title">
          <SidebarMenuButton
            class="text-neutral-600 hover:text-neutral-800 dark:text-neutral-300 dark:hover:text-neutral-100"
          >
            <template #render="{ props }">
              <!-- oxlint-disable vue/no-unsafe-url -- footer items are hard-coded links passed by the app, not user input. -->
              <a
                v-bind="props"
                :href="toUrl(item.href)"
                target="_blank"
                rel="noopener noreferrer"
              >
                <component :is="item.icon" />
                <span>{{ item.title }}</span>
              </a>
              <!-- oxlint-enable vue/no-unsafe-url -->
            </template>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
</template>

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

interface Props {
  items: Array<NavItem>;
  class?: string;
}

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
            class="text-sidebar-foreground hover:text-sidebar-accent-foreground"
            as-child
          >
            <!-- eslint-disable vue/no-unsafe-url -- footer items are hard-coded links passed by the app, not user input. -->
            <a
              :href="toUrl(item.href)"
              target="_blank"
              rel="noopener noreferrer"
            >
              <component :is="item.icon" />
              <span>{{ item.title }}</span>
            </a>
            <!-- eslint-enable vue/no-unsafe-url -->
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
</template>

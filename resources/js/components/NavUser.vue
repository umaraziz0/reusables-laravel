<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { ChevronsUpDown } from '@lucide/vue';
import { computed } from 'vue';

import { Menu, MenuContent, MenuTrigger } from '@/components/ui/menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import UserInfo from '@/components/UserInfo.vue';
import UserMenuContent from '@/components/UserMenuContent.vue';

const page = usePage();
const user = computed(() => page.props.auth.user);
const { isMobile, state } = useSidebar();
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <Menu>
        <MenuTrigger>
          <template #render="{ props }">
            <SidebarMenuButton
              v-bind="props"
              size="lg"
              class="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              data-test="sidebar-menu-button"
            >
              <UserInfo :user="user" />
              <ChevronsUpDown class="ml-auto size-4" />
            </SidebarMenuButton>
          </template>
        </MenuTrigger>
        <MenuContent
          class="w-(--anchor-width) min-w-56 rounded-lg"
          :side="
            isMobile ? 'bottom' : state === 'collapsed' ? 'left' : 'bottom'
          "
          align="end"
          :side-offset="4"
        >
          <UserMenuContent :user="user" />
        </MenuContent>
      </Menu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>

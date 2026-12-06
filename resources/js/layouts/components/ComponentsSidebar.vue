<script setup lang="ts">
import type { NavItem } from '@/types';

import { Link } from '@inertiajs/vue3';
import {
  AlertCircle,
  ChevronDown,
  ChevronsRight,
  ChevronsUpDown,
  CircleDot,
  CloudDownload,
  Ellipsis,
  FormInput,
  LetterText,
  ListChevronsUpDown,
  Phone,
  RectangleEllipsis,
  SquareCheckBig,
  SquarePower,
  Table,
  Tag,
  TextCursorInput,
  TextSearch,
  ToggleRight,
} from '@lucide/vue';

import {
  formCheckboxField,
  formInputField,
  formInputGroupField,
  formPhoneNumberField,
  formRadioField,
  formSearchSelectField,
  formSelectField,
  formSwitchField,
  formTextareaField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Types --- //
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
// --- Components --- //
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import {
  alert,
  badges,
  breadcrumbs,
  buttons,
  collapsible,
  dataFetching,
  pagination,
  skeleton,
  table,
} from '@/routes/components';

// --- Constants --- //

const componentNavItems: Array<NavItem> = [
  {
    title: 'Alert',
    href: alert(),
    icon: AlertCircle,
  },
  {
    title: 'Badges',
    href: badges(),
    icon: Tag,
  },
  {
    title: 'Breadcrumbs',
    href: breadcrumbs(),
    icon: ChevronsRight,
  },
  {
    title: 'Buttons',
    href: buttons(),
    icon: SquarePower,
  },
  {
    title: 'Collapsible',
    href: collapsible(),
    icon: ChevronsUpDown,
  },
  {
    title: 'Data Fetching',
    href: dataFetching(),
    icon: CloudDownload,
  },
  {
    title: 'Form',
    href: formInputField(),
    icon: FormInput,
    isFolder: true,
    subItems: [
      {
        title: 'Input Field',
        href: formInputField(),
        icon: FormInput,
      },
      {
        title: 'Input Group Field',
        href: formInputGroupField(),
        icon: TextCursorInput,
      },
      {
        title: 'Phone Number Field',
        href: formPhoneNumberField(),
        icon: Phone,
      },
      {
        title: 'Select Field',
        href: formSelectField(),
        icon: ListChevronsUpDown,
      },
      {
        title: 'Search Select Field',
        href: formSearchSelectField(),
        icon: TextSearch,
      },
      {
        title: 'Textarea Field',
        href: formTextareaField(),
        icon: LetterText,
      },
      {
        title: 'Checkbox Field',
        href: formCheckboxField(),
        icon: SquareCheckBig,
      },
      {
        title: 'Radio Field',
        href: formRadioField(),
        icon: CircleDot,
      },
      {
        title: 'Switch Field',
        href: formSwitchField(),
        icon: ToggleRight,
      },
    ],
  },
  {
    title: 'Pagination',
    href: pagination(),
    icon: Ellipsis,
  },
  {
    title: 'Skeleton',
    href: skeleton(),
    icon: RectangleEllipsis,
  },
  {
    title: 'Table',
    href: table(),
    icon: Table,
  },
];

// --- Hooks --- //

const { isCurrentUrl } = useCurrentUrl();

// --- Methods --- //

function hasActiveSubItem(item: NavItem): boolean {
  return item.subItems?.some((subItem) => isCurrentUrl(subItem.href)) ?? false;
}
</script>

<template>
  <Sidebar collapsible="icon" variant="inset">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg">
            <template #render="{ props }">
              <Link v-bind="props" :href="buttons()">
                <span class="ml-1 truncate text-sm font-semibold"
                  >Components</span
                >
              </Link>
            </template>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup class="px-2 py-0">
        <SidebarGroupLabel>Preview</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem v-for="item in componentNavItems" :key="item.title">
            <!-- Menu Folder -->
            <Collapsible
              v-if="item.isFolder"
              :default-open="hasActiveSubItem(item)"
              class="group/collapsible"
            >
              <SidebarMenuButton class="cursor-pointer" :tooltip="item.title">
                <template #render="{ props }">
                  <CollapsibleTrigger v-bind="props">
                    <component :is="item.icon" />
                    <span>{{ item.title }}</span>
                    <ChevronDown
                      class="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-180"
                    />
                  </CollapsibleTrigger>
                </template>
              </SidebarMenuButton>

              <CollapsibleContent
                class="flex flex-col gap-1 py-1 pl-4 group-data-[collapsible=icon]:pl-0"
              >
                <SidebarMenuButton
                  v-for="subItem in item.subItems"
                  :is-active="isCurrentUrl(subItem.href)"
                  :key="subItem.title"
                >
                  <template #render="{ props }">
                    <Link v-bind="props" :href="subItem.href">
                      <component :is="subItem.icon" />
                      <span>{{ subItem.title }}</span>
                    </Link>
                  </template>
                </SidebarMenuButton>
              </CollapsibleContent>
            </Collapsible>

            <!-- Menu Item -->
            <SidebarMenuButton
              v-else
              :is-active="isCurrentUrl(item.href)"
              :tooltip="item.title"
            >
              <template #render="{ props }">
                <Link v-bind="props" :href="item.href">
                  <component :is="item.icon" />
                  <span>{{ item.title }}</span>
                </Link>
              </template>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <slot />
</template>

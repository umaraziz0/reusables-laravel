<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { Copy, LogOut, Pencil, Settings, Trash2, User } from '@lucide/vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from '@/components/ui/menu';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { menu } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Menu',
          href: menu().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Menu" />

  <Heading
    title="Menu"
    description="A list of actions or options that opens from a button"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Items with icons and shortcuts
    </h3>
    <div>
      <Menu>
        <MenuTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Actions</Button>
          </template>
        </MenuTrigger>
        <MenuContent class="w-48">
          <MenuItem value="edit">
            <Pencil />
            Edit
            <MenuShortcut>⌘E</MenuShortcut>
          </MenuItem>
          <MenuItem value="duplicate">
            <Copy />
            Duplicate
            <MenuShortcut>⌘D</MenuShortcut>
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="delete" variant="destructive">
            <Trash2 />
            Delete
            <MenuShortcut>⌫</MenuShortcut>
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Groups and labels</h3>
    <div>
      <Menu>
        <MenuTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">My account</Button>
          </template>
        </MenuTrigger>
        <MenuContent class="w-48">
          <MenuGroup>
            <MenuGroupLabel>Account</MenuGroupLabel>
            <MenuItem value="profile">
              <User />
              Profile
            </MenuItem>
            <MenuItem value="settings">
              <Settings />
              Settings
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem value="log-out">
            <LogOut />
            Log out
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Checkbox and radio items
    </h3>
    <div>
      <Menu>
        <MenuTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">View</Button>
          </template>
        </MenuTrigger>
        <MenuContent class="w-48">
          <MenuGroup>
            <MenuGroupLabel>Show</MenuGroupLabel>
            <MenuCheckboxItem value="status-bar" default-checked>
              Status bar
            </MenuCheckboxItem>
            <MenuCheckboxItem value="line-numbers"
              >Line numbers</MenuCheckboxItem
            >
          </MenuGroup>
          <MenuSeparator />
          <MenuRadioGroup default-value="comfortable">
            <MenuGroupLabel>Density</MenuGroupLabel>
            <MenuRadioItem value="compact">Compact</MenuRadioItem>
            <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Submenu</h3>
    <div>
      <Menu>
        <MenuTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Share</Button>
          </template>
        </MenuTrigger>
        <MenuContent class="w-48">
          <MenuItem value="copy-link">Copy link</MenuItem>
          <MenuSub>
            <MenuSubTrigger>Send to</MenuSubTrigger>
            <MenuSubContent class="w-40">
              <MenuItem value="email">Email</MenuItem>
              <MenuItem value="message">Message</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
    </div>
  </section>
</template>

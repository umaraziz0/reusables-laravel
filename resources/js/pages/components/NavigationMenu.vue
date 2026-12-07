<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { navigationMenu } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Navigation Menu',
          href: navigationMenu().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const products = [
  { title: 'Analytics', description: 'See how people use your app.' },
  { title: 'Billing', description: 'Send invoices and take payments.' },
  { title: 'Reports', description: 'Export your data as a spreadsheet.' },
  { title: 'Integrations', description: 'Connect the tools you already use.' },
];

const resources = [
  { title: 'Documentation', description: 'Guides for every feature.' },
  { title: 'Changelog', description: 'What changed in each release.' },
];
</script>

<template>
  <Head title="Navigation Menu" />

  <Heading
    title="Navigation Menu"
    description="Site navigation with links and panels of links"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Panels and links</h3>
    <NavigationMenu aria-label="Example">
      <NavigationMenuList>
        <NavigationMenuItem value="products">
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul class="grid w-[400px] gap-1 md:grid-cols-2">
              <li v-for="item in products" :key="item.title">
                <NavigationMenuLink href="#">
                  <span class="font-medium">{{ item.title }}</span>
                  <span class="text-muted-foreground">{{
                    item.description
                  }}</span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul class="grid w-[250px] gap-1">
              <li v-for="item in resources" :key="item.title">
                <NavigationMenuLink href="#">
                  <span class="font-medium">{{ item.title }}</span>
                  <span class="text-muted-foreground">{{
                    item.description
                  }}</span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#" :class="navigationMenuTriggerStyle()">
            Pricing
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </section>
</template>

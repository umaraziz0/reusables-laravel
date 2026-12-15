<script setup lang="ts">
import type { InertiaLinkProps } from '@inertiajs/vue3';
import type { HTMLAttributes } from 'vue';

import { Link } from '@inertiajs/vue3';
import { Menu, X } from '@lucide/vue';
import { cn } from 'cn';

import AppLogoIcon from '@/components/AppLogoIcon.vue';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCurrentUrl } from '@/composables/useCurrentUrl';
import { appName } from '@/lib/utils';
import { home } from '@/routes';

interface SiteHeaderLink {
  title: string;
  href: NonNullable<InertiaLinkProps['href']>;
  /**
   * Shown under the title when the link sits in a group's panel.
   */
  description?: string;
}

/**
 * A trigger that opens a panel of links on desktop, and a titled list in the
 * mobile menu.
 */
interface SiteHeaderGroup {
  title: string;
  links: Array<SiteHeaderLink>;
}

type SiteHeaderItem = SiteHeaderLink | SiteHeaderGroup;

const props = withDefaults(
  defineProps<{
    /**
     * Pins the header to the top of its scroll container. Off by default.
     */
    sticky?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    sticky: false,
  },
);

// --- Constants --- //

/**
 * The site's navigation. Every page shares it, so it lives here instead of in
 * a prop.
 */
const links: Array<SiteHeaderItem> = [
  {
    title: 'Products',
    links: [
      {
        title: 'Analytics',
        href: '#analytics',
        description: 'See how people use your app.',
      },
      {
        title: 'Billing',
        href: '#billing',
        description: 'Send invoices and take payments.',
      },
      {
        title: 'Reports',
        href: '#reports',
        description: 'Export your data as a spreadsheet.',
      },
      {
        title: 'Integrations',
        href: '#integrations',
        description: 'Connect the tools you already use.',
      },
    ],
  },
  {
    title: 'Resources',
    links: [
      {
        title: 'Documentation',
        href: '#documentation',
        description: 'Guides for every feature.',
      },
      {
        title: 'Changelog',
        href: '#changelog',
        description: 'What changed in each release.',
      },
    ],
  },
  { title: 'Pricing', href: '#pricing' },
];

const name = appName();

// --- Hooks --- //

const { isCurrentUrl } = useCurrentUrl();

// --- Methods --- //

const isGroup = (item: SiteHeaderItem): item is SiteHeaderGroup =>
  'links' in item;

const linksOf = (item: SiteHeaderItem): Array<SiteHeaderLink> =>
  isGroup(item) ? item.links : [item];
</script>

<template>
  <header
    data-slot="site-header"
    :data-sticky="props.sticky ? '' : undefined"
    :class="
      cn(
        'border-b border-border bg-background text-foreground',
        props.sticky && 'sticky top-0 z-40',
        props.class,
      )
    "
  >
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:px-6">
      <div data-slot="site-header-logo" class="flex items-center">
        <Link
          :href="home()"
          :aria-label="name"
          class="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <AppLogoIcon class="size-8 fill-current" aria-hidden="true" />
        </Link>
      </div>

      <div class="ml-auto flex min-w-0 items-center gap-2 md:gap-6">
        <div
          data-slot="site-header-nav"
          class="hidden min-w-0 items-center md:flex"
        >
          <NavigationMenu aria-label="Primary">
            <NavigationMenuList>
              <NavigationMenuItem
                v-for="item in links"
                :key="item.title"
                :value="isGroup(item) ? item.title : undefined"
              >
                <template v-if="isGroup(item)">
                  <NavigationMenuTrigger
                    :class="
                      cn(
                        'px-3 text-muted-foreground',
                        item.links.some((link) => isCurrentUrl(link.href)) &&
                          'bg-accent text-foreground',
                      )
                    "
                  >
                    {{ item.title }}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul
                      :class="
                        cn(
                          'grid gap-1',
                          item.links.length > 2
                            ? 'w-[400px] grid-cols-2'
                            : 'w-[250px]',
                        )
                      "
                    >
                      <li v-for="link in item.links" :key="link.title">
                        <NavigationMenuLink :current="isCurrentUrl(link.href)">
                          <template #render="{ props: linkProps }">
                            <Link v-bind="linkProps" :href="link.href">
                              <span class="font-medium">{{ link.title }}</span>
                              <span
                                v-if="link.description"
                                class="text-muted-foreground"
                              >
                                {{ link.description }}
                              </span>
                            </Link>
                          </template>
                        </NavigationMenuLink>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </template>
                <NavigationMenuLink
                  v-else
                  :current="isCurrentUrl(item.href)"
                  :class="
                    cn(
                      navigationMenuTriggerStyle(),
                      'px-3 text-muted-foreground data-current:bg-accent data-current:text-foreground',
                    )
                  "
                >
                  <template #render="{ props: linkProps }">
                    <Link v-bind="linkProps" :href="item.href">
                      {{ item.title }}
                    </Link>
                  </template>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div
          v-if="$slots.actions"
          data-slot="site-header-actions"
          class="flex items-center gap-2"
        >
          <slot name="actions" />
        </div>

        <div class="md:hidden" data-slot="site-header-menu">
          <Drawer side="right">
            <DrawerTrigger>
              <template #render="{ props: triggerProps }">
                <Button
                  v-bind="triggerProps"
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                >
                  <Menu aria-hidden="true" />
                </Button>
              </template>
            </DrawerTrigger>
            <DrawerBackdrop />
            <DrawerContent class="w-72 gap-6 p-6">
              <div class="flex items-center justify-between gap-3">
                <DrawerTitle>Menu</DrawerTitle>
                <DrawerClose
                  aria-label="Close menu"
                  class="rounded-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden [&_svg]:size-4"
                >
                  <X aria-hidden="true" />
                </DrawerClose>
              </div>
              <!-- Reaches into the drawer's padding, so the scrollbar and focus rings have room. -->
              <ScrollArea class="-mx-4 -my-1" content-class="px-4 py-1">
                <nav
                  aria-label="Primary"
                  data-slot="site-header-mobile-nav"
                  class="flex flex-col gap-1"
                >
                  <template v-for="item in links" :key="item.title">
                    <p
                      v-if="isGroup(item)"
                      class="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground"
                    >
                      {{ item.title }}
                    </p>
                    <Link
                      v-for="link in linksOf(item)"
                      :key="link.title"
                      :href="link.href"
                      :aria-current="
                        isCurrentUrl(link.href) ? 'page' : undefined
                      "
                      class="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
                    >
                      {{ link.title }}
                    </Link>
                  </template>
                </nav>
              </ScrollArea>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </div>
  </header>
</template>

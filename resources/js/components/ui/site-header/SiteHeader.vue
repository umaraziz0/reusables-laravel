<script setup lang="ts">
import type { SiteHeaderLink } from './types';
import type { HTMLAttributes } from 'vue';

import { Link } from '@inertiajs/vue3';
import { Menu, X } from '@lucide/vue';
import { cn } from 'cn';

import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

const props = withDefaults(
  defineProps<{
    links?: Array<SiteHeaderLink>;
    /**
     * Pins the header to the top of its scroll container. Off by default.
     */
    sticky?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    links: () => [],
    sticky: false,
  },
);

const linkClass =
  'rounded-md text-sm font-medium text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-accent aria-[current=page]:text-foreground';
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
    <div
      class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:gap-6 md:px-6"
    >
      <div class="md:hidden" data-slot="site-header-menu">
        <Drawer side="left">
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
            <nav
              aria-label="Primary"
              data-slot="site-header-mobile-nav"
              class="flex flex-col gap-1"
            >
              <Link
                v-for="link in props.links"
                :key="`${link.title}-${link.href}`"
                :href="link.href"
                :aria-current="link.active ? 'page' : undefined"
                :class="cn(linkClass, 'px-3 py-2')"
              >
                {{ link.title }}
              </Link>
            </nav>
          </DrawerContent>
        </Drawer>
      </div>

      <div data-slot="site-header-logo" class="flex items-center">
        <slot name="logo" />
      </div>

      <nav
        aria-label="Primary"
        data-slot="site-header-nav"
        class="hidden min-w-0 items-center gap-1 md:flex md:flex-1"
      >
        <Link
          v-for="link in props.links"
          :key="`${link.title}-${link.href}`"
          :href="link.href"
          :aria-current="link.active ? 'page' : undefined"
          :class="cn(linkClass, 'inline-flex items-center px-3 py-2')"
        >
          {{ link.title }}
        </Link>
      </nav>

      <div
        data-slot="site-header-actions"
        class="ml-auto flex items-center gap-2"
      >
        <slot name="actions" />
      </div>
    </div>
  </header>
</template>

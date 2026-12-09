<script setup lang="ts">
import type { InertiaLinkProps } from '@inertiajs/vue3';
import type { HTMLAttributes } from 'vue';

import { Link, usePage } from '@inertiajs/vue3';
import { cn } from 'cn';

import AppLogoIcon from '@/components/AppLogoIcon.vue';
import { home } from '@/routes';

interface SiteFooterLink {
  title: string;
  href: NonNullable<InertiaLinkProps['href']>;
}

interface SiteFooterColumn {
  title: string;
  links: Array<SiteFooterLink>;
}

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();

// --- Constants --- //

/**
 * The site's footer links. Every page shares them, so they live here instead
 * of in a prop.
 */
const columns: Array<SiteFooterColumn> = [
  {
    title: 'Product',
    links: [
      { title: 'Overview', href: '#overview' },
      { title: 'Pricing', href: '#pricing' },
      { title: 'Changelog', href: '#changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { title: 'About', href: '#about' },
      { title: 'Careers', href: '#careers' },
      { title: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { title: 'Privacy', href: '#privacy' },
      { title: 'Terms', href: '#terms' },
    ],
  },
];

const year = new Date().getFullYear();

// --- Hooks --- //

const name = usePage().props.name;
</script>

<template>
  <footer
    data-slot="site-footer"
    :class="
      cn(
        'rounded-lg border border-border bg-background text-foreground',
        props.class,
      )
    "
  >
    <div class="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-10 md:px-6">
      <div
        data-slot="site-footer-columns"
        class="flex flex-col gap-10 md:flex-row md:items-start md:justify-between"
      >
        <div class="max-w-sm space-y-3">
          <Link
            :href="home()"
            :aria-label="name"
            data-slot="site-footer-logo"
            class="inline-flex rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <AppLogoIcon class="size-8 fill-current" aria-hidden="true" />
          </Link>
          <p data-slot="site-footer-text" class="text-sm text-muted-foreground">
            Tools for teams that ship every week.
          </p>
        </div>

        <div
          class="grid flex-1 grid-cols-1 gap-8 md:auto-cols-fr md:grid-flow-col"
        >
          <nav
            v-for="column in columns"
            :key="column.title"
            :aria-label="column.title"
            class="space-y-3"
          >
            <p class="text-sm font-medium text-foreground">
              {{ column.title }}
            </p>
            <ul class="space-y-2">
              <li v-for="link in column.links" :key="link.title">
                <Link
                  :href="link.href"
                  class="rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {{ link.title }}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <p
        data-slot="site-footer-copyright"
        class="border-t border-border pt-6 text-sm text-muted-foreground"
      >
        © {{ year }} {{ name }}
      </p>
    </div>
  </footer>
</template>

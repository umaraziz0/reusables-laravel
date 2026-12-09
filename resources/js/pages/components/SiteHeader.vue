<script setup lang="ts">
import type {
  SiteHeaderItem,
  SiteHeaderLink,
} from '@/components/ui/site-header';

import { Head } from '@inertiajs/vue3';

import AppLogoIcon from '@/components/AppLogoIcon.vue';
import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { SiteHeader } from '@/components/ui/site-header';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { siteHeader } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Site Header',
          href: siteHeader().url,
        },
      ],
    },
  ],
});

const marketingLinks: Array<SiteHeaderItem> = [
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
  { title: 'Pricing', href: '#pricing', active: true },
];

const minimalLinks: Array<SiteHeaderLink> = [
  { title: 'Home', href: '#home', active: true },
  { title: 'About', href: '#about' },
];
</script>

<template>
  <Head title="Site Header" />

  <Heading
    title="Site Header"
    description="A site header with the logo on the left and navigation on the right"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Marketing</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteHeader :links="marketingLinks">
        <template #logo>
          <a
            href="#top"
            aria-label="Home"
            class="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <AppLogoIcon class="size-8 fill-current" />
          </a>
        </template>
        <template #actions>
          <Button>Get started</Button>
        </template>
      </SiteHeader>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Minimal</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteHeader :links="minimalLinks">
        <template #logo>
          <a
            href="#home"
            aria-label="Home"
            class="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <AppLogoIcon class="size-8 fill-current" />
          </a>
        </template>
      </SiteHeader>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Sticky</h3>
    <div class="h-64 overflow-y-auto rounded-lg border border-border">
      <SiteHeader sticky :links="minimalLinks">
        <template #logo>
          <AppLogoIcon class="size-8 fill-current" aria-hidden="true" />
        </template>
        <template #actions>
          <Button variant="outline" size="sm">Sign in</Button>
        </template>
      </SiteHeader>
      <div class="space-y-4 p-4 text-sm text-muted-foreground">
        <p v-for="section in 8" :key="section">
          Section {{ section }}. Scroll this panel to keep the header pinned.
        </p>
      </div>
    </div>
  </section>
</template>

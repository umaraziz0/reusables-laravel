<script setup lang="ts">
import type { SiteFooterColumn } from '@/components/ui/site-footer';

import { Head } from '@inertiajs/vue3';

import AppLogoIcon from '@/components/AppLogoIcon.vue';
import Heading from '@/components/Heading.vue';
import { SiteFooter } from '@/components/ui/site-footer';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { siteFooter } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Site Footer',
          href: siteFooter().url,
        },
      ],
    },
  ],
});

const marketingColumns: Array<SiteFooterColumn> = [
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

const minimalColumns: Array<SiteFooterColumn> = [
  {
    title: 'Explore',
    links: [
      { title: 'Home', href: '#home' },
      { title: 'About', href: '#about' },
    ],
  },
];

const year = new Date().getFullYear();
</script>

<template>
  <Head title="Site Footer" />

  <Heading
    title="Site Footer"
    description="A site footer with link columns that stack on small screens"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Marketing</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteFooter :columns="marketingColumns">
        <template #logo>
          <a
            href="#top"
            aria-label="Home"
            class="inline-flex rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <AppLogoIcon class="size-8 fill-current" />
          </a>
        </template>
        <template #text> Tools for teams that ship every week. </template>
        <template #copyright>© {{ year }} Acme</template>
      </SiteFooter>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Minimal</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteFooter :columns="minimalColumns">
        <template #logo>
          <AppLogoIcon class="size-8 fill-current" aria-hidden="true" />
        </template>
        <template #text>A shorter footer for simple pages.</template>
        <template #copyright>© {{ year }} Acme</template>
      </SiteFooter>
    </div>
  </section>
</template>

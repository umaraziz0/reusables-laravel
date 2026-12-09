<script setup lang="ts">
import type { SiteFooterColumn } from '@/components/ui/site-footer';
import type { SiteHeaderLink } from '@/components/ui/site-header';

import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { SiteFooter } from '@/components/ui/site-footer';
import { SiteHeader } from '@/components/ui/site-header';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { headerAndFooter } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Header and Footer',
          href: headerAndFooter().url,
        },
      ],
    },
  ],
});

const marketingLinks: Array<SiteHeaderLink> = [
  { title: 'Product', href: '#product' },
  { title: 'Pricing', href: '#pricing', active: true },
  { title: 'Docs', href: '#docs' },
];

const minimalLinks: Array<SiteHeaderLink> = [
  { title: 'Home', href: '#home', active: true },
  { title: 'About', href: '#about' },
];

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
  <Head title="Header and Footer" />

  <Heading
    title="Header and Footer"
    description="A site header and footer that pages can drop in"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Marketing header</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteHeader :links="marketingLinks">
        <template #logo>
          <a
            href="#top"
            class="rounded-sm text-sm font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Acme
          </a>
        </template>
        <template #actions>
          <Button>Get started</Button>
        </template>
      </SiteHeader>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Minimal header</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteHeader :links="minimalLinks">
        <template #logo>
          <a
            href="#home"
            class="rounded-sm text-sm font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Acme
          </a>
        </template>
      </SiteHeader>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Sticky header</h3>
    <div class="h-64 overflow-y-auto rounded-lg border border-border">
      <SiteHeader sticky :links="minimalLinks">
        <template #logo>
          <span class="text-sm font-semibold tracking-tight">Acme</span>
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

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Marketing footer</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteFooter :columns="marketingColumns">
        <template #logo>
          <a
            href="#top"
            class="rounded-sm text-sm font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Acme
          </a>
        </template>
        <template #text> Tools for teams that ship every week. </template>
        <template #copyright>© {{ year }} Acme</template>
      </SiteFooter>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Minimal footer</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteFooter :columns="minimalColumns">
        <template #logo>
          <span class="text-sm font-semibold tracking-tight">Acme</span>
        </template>
        <template #text>A shorter footer for simple pages.</template>
        <template #copyright>© {{ year }} Acme</template>
      </SiteFooter>
    </div>
  </section>
</template>

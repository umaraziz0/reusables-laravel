<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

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
</script>

<template>
  <Head title="Site Header" />

  <Heading
    title="Site Header"
    description="The site's header: logo on the left, navigation on the right"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Default</h3>
    <div class="overflow-hidden rounded-lg border border-border">
      <SiteHeader>
        <template #actions>
          <Button>Get started</Button>
        </template>
      </SiteHeader>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Sticky</h3>
    <div class="h-64 overflow-y-auto rounded-lg border border-border">
      <SiteHeader sticky />
      <div class="space-y-4 p-4 text-sm text-muted-foreground">
        <p v-for="section in 8" :key="section">
          Section {{ section }}. Scroll this panel to keep the header pinned.
        </p>
      </div>
    </div>
  </section>
</template>

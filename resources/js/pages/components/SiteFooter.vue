<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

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
</script>

<template>
  <Head title="Site Footer" />

  <Heading
    title="Site Footer"
    description="The site's footer, with link columns that stack on small screens"
  />

  <div class="overflow-hidden rounded-lg border border-border">
    <SiteFooter />
  </div>
</template>

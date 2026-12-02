<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Skeleton } from '@/components/ui/skeleton';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { skeleton } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Skeleton',
          href: skeleton().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Skeleton" />

  <Heading
    title="Skeleton"
    description="A placeholder shown while content is loading"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Avatar with text</h3>
    <div class="flex items-center gap-4">
      <Skeleton class="size-12 rounded-full" />
      <div class="space-y-2">
        <Skeleton class="h-4 w-[250px]" />
        <Skeleton class="h-4 w-[200px]" />
      </div>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Single bar</h3>
    <Skeleton class="h-[20px] w-[100px] rounded-full" />
  </section>
</template>

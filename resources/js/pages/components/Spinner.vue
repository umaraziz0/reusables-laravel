<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { spinner } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Spinner',
          href: spinner().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Spinner" />

  <Heading
    title="Spinner"
    description="An animated icon that shows something is loading"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Sizes</h3>
    <div class="flex items-center gap-4">
      <Spinner class="size-3" />
      <Spinner />
      <Spinner class="size-6" />
      <Spinner class="size-8" />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">In a button</h3>
    <div class="flex flex-wrap items-center gap-2">
      <Button disabled>
        <Spinner />
        Saving…
      </Button>
      <Button variant="outline" disabled>
        <Spinner />
        Loading
      </Button>
    </div>
  </section>
</template>

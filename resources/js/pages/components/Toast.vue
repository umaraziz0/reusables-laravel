<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { toast } from '@ui-sdk/vue/toast';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { toast as toastRoute } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Toast',
          href: toastRoute().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Toast" />

  <Heading
    title="Toast"
    description="A short message that appears in the corner, then goes away"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Types</h3>
    <div class="flex flex-wrap gap-2">
      <Button variant="outline" @click="toast.success('Changes saved')">
        Success
      </Button>
      <Button
        variant="outline"
        @click="toast.info('A new version is available')"
      >
        Info
      </Button>
      <Button
        variant="outline"
        @click="toast.warning('Storage is almost full')"
      >
        Warning
      </Button>
      <Button variant="outline" @click="toast.error(`Couldn't save changes`)">
        Error
      </Button>
    </div>
  </section>
</template>

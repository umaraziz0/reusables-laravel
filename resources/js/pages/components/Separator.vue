<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Separator } from '@/components/ui/separator';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { separator } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Separator',
          href: separator().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Separator" />

  <Heading
    title="Separator"
    description="A thin line that divides content into groups"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Horizontal</h3>
    <div class="w-full max-w-md">
      <p class="text-sm font-medium">Account settings</p>
      <p class="text-sm text-muted-foreground">
        Change your profile and preferences.
      </p>
      <Separator class="my-4" />
      <p class="text-sm text-muted-foreground">
        Content below the separator belongs to a new group.
      </p>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Vertical</h3>
    <div class="flex h-5 items-center gap-4 text-sm">
      <span>Profile</span>
      <Separator orientation="vertical" />
      <span>Settings</span>
      <Separator orientation="vertical" />
      <span>Billing</span>
    </div>
  </section>
</template>

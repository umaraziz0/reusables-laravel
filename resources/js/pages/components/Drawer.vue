<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { X } from '@lucide/vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { drawer } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Drawer',
          href: drawer().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const sides = [
  { side: 'right', label: 'Right' },
  { side: 'left', label: 'Left' },
  { side: 'top', label: 'Top' },
  { side: 'bottom', label: 'Bottom' },
] as const;
</script>

<template>
  <Head title="Drawer" />

  <Heading
    title="Drawer"
    description="A panel that slides in from an edge of the screen"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Sides</h3>
    <div class="flex flex-wrap gap-2">
      <Drawer v-for="{ side, label } in sides" :key="side" :side="side">
        <DrawerTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">{{ label }}</Button>
          </template>
        </DrawerTrigger>
        <DrawerBackdrop />
        <DrawerContent class="p-6">
          <div class="flex flex-col gap-2 pr-6">
            <DrawerTitle>{{ label }} drawer</DrawerTitle>
            <DrawerDescription>
              This drawer slides in from the {{ side }} edge. Press Escape or
              click outside to close it.
            </DrawerDescription>
          </div>
          <div class="flex justify-end">
            <DrawerClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="secondary">Close</Button>
              </template>
            </DrawerClose>
          </div>
          <DrawerClose
            aria-label="Close"
            class="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden [&_svg]:size-4"
          >
            <X aria-hidden="true" />
          </DrawerClose>
        </DrawerContent>
      </Drawer>
    </div>
  </section>
</template>

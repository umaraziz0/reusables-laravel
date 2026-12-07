<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from '@lucide/vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { tooltip } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Tooltip',
          href: tooltip().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const sides = [
  { side: 'top', label: 'Top', icon: ArrowUp },
  { side: 'right', label: 'Right', icon: ArrowRight },
  { side: 'bottom', label: 'Bottom', icon: ArrowDown },
  { side: 'left', label: 'Left', icon: ArrowLeft },
] as const;
</script>

<template>
  <Head title="Tooltip" />

  <Heading
    title="Tooltip"
    description="A short label that shows when an element is hovered or focused"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Placement on icon buttons
    </h3>
    <div class="flex flex-wrap gap-2">
      <Tooltip v-for="{ side, label, icon } in sides" :key="side">
        <TooltipTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline" size="icon">
              <component :is="icon" />
              <span class="sr-only">{{ label }}</span>
            </Button>
          </template>
        </TooltipTrigger>
        <TooltipContent :side="side">Opens on the {{ side }}</TooltipContent>
      </Tooltip>
    </div>
  </section>
</template>

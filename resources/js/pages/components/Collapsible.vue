<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { collapsible } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Collapsible',
          href: collapsible().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Collapsible" />

  <Heading
    title="Collapsible"
    description="An expandable section that shows or hides content"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Default (closed)</h3>
    <Collapsible class="w-full max-w-md">
      <CollapsibleTrigger>
        <span>What is a collapsible?</span>
      </CollapsibleTrigger>
      <CollapsiblePanel>
        A collapsible lets you show or hide content with a single click. It
        provides an accessible way to expand and collapse sections dynamically.
      </CollapsiblePanel>
    </Collapsible>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Default open</h3>
    <Collapsible default-open class="w-full max-w-md">
      <CollapsibleTrigger>
        <span>Click to collapse</span>
      </CollapsibleTrigger>
      <CollapsiblePanel>
        This content is visible by default. Click the trigger to hide it.
      </CollapsiblePanel>
    </Collapsible>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Multiple items (FAQ style)
    </h3>
    <div class="w-full max-w-md space-y-2">
      <Collapsible
        v-for="item in [
          {
            question: 'How do I get started?',
            answer:
              'Begin by creating an account and completing your profile. Then explore the dashboard to see what options are available.',
          },
          {
            question: 'Can I cancel anytime?',
            answer:
              'Yes, you can cancel your subscription at any time. Your access will continue until the end of your billing period.',
          },
          {
            question: 'Is there a free trial?',
            answer:
              'We offer a 14-day free trial for new users. No credit card required to sign up.',
          },
        ]"
        :key="item.question"
      >
        <CollapsibleTrigger>
          <span>{{ item.question }}</span>
        </CollapsibleTrigger>
        <CollapsiblePanel>
          {{ item.answer }}
        </CollapsiblePanel>
      </Collapsible>
    </div>
  </section>
</template>

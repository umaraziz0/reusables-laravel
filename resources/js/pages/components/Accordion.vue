<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/ui/accordion';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { accordion } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Accordion',
          href: accordion().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const faqItems = [
  {
    value: 'shipping',
    question: 'How long does shipping take?',
    answer:
      'Standard orders arrive in 3 to 5 business days. Express orders arrive in 1 to 2 business days.',
  },
  {
    value: 'returns',
    question: 'Can I return an item?',
    answer:
      'You can return any unused item within 30 days of delivery for a full refund.',
  },
  {
    value: 'support',
    question: 'How do I contact support?',
    answer:
      'Send us a message from your account page. We reply within one business day.',
  },
];
</script>

<template>
  <Head title="Accordion" />

  <Heading
    title="Accordion"
    description="A stack of headings that each show or hide a section of content"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Single (one item open at a time)
    </h3>
    <Accordion class="w-full max-w-md">
      <AccordionItem
        v-for="item in faqItems"
        :key="item.value"
        :value="item.value"
      >
        <AccordionHeader>
          <AccordionTrigger>{{ item.question }}</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>{{ item.answer }}</AccordionPanel>
      </AccordionItem>
    </Accordion>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Multiple items open
    </h3>
    <Accordion multiple class="w-full max-w-md">
      <AccordionItem
        v-for="item in faqItems"
        :key="item.value"
        :value="item.value"
      >
        <AccordionHeader>
          <AccordionTrigger>{{ item.question }}</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>{{ item.answer }}</AccordionPanel>
      </AccordionItem>
    </Accordion>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Open by default</h3>
    <Accordion :default-value="['returns']" class="w-full max-w-md">
      <AccordionItem
        v-for="item in faqItems"
        :key="item.value"
        :value="item.value"
      >
        <AccordionHeader>
          <AccordionTrigger>{{ item.question }}</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>{{ item.answer }}</AccordionPanel>
      </AccordionItem>
    </Accordion>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Disabled item</h3>
    <Accordion class="w-full max-w-md">
      <AccordionItem
        v-for="item in faqItems"
        :key="item.value"
        :value="item.value"
        :disabled="item.value === 'support'"
      >
        <AccordionHeader>
          <AccordionTrigger>{{ item.question }}</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>{{ item.answer }}</AccordionPanel>
      </AccordionItem>
    </Accordion>
  </section>
</template>

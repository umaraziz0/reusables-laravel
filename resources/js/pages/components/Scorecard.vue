<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Scorecard } from '@/components/ui/scorecard';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { scorecard } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Scorecard',
          href: scorecard().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Scorecard" />

  <Heading
    title="Scorecard"
    description="A card that shows a headline figure with an optional trend, description and loading state"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
    <Scorecard title="Total users" :value="12480" class="w-full max-w-xs" />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Formats</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Scorecard
        title="Revenue"
        :value="48215.5"
        :format="{ style: 'currency', currency: 'USD' }"
      />
      <Scorecard
        title="Conversion rate"
        :value="0.184"
        :format="{ style: 'percent', maximumFractionDigits: 1 }"
      />
      <Scorecard
        title="Page views"
        :value="1234567"
        :format="{ notation: 'compact', maximumFractionDigits: 1 }"
      />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Grid</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Scorecard title="Open tickets" :value="42" />
      <Scorecard title="Resolved today" :value="128" />
      <Scorecard
        title="Avg. response time (min)"
        :value="3.75"
        :format="{ maximumFractionDigits: 2 }"
      />
      <Scorecard
        title="Refunds"
        :value="1290"
        :format="{
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }"
      />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Trend</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Scorecard
        title="Monthly revenue"
        :value="48215.5"
        :format="{ style: 'currency', currency: 'USD' }"
        :trend="0.125"
        trend-label="vs last month"
      />
      <Scorecard
        title="Active users"
        :value="8312"
        :trend="-0.042"
        trend-label="vs last week"
      />
      <Scorecard
        title="Avg. response time"
        :value="2.4"
        :format="{ style: 'unit', unit: 'minute', maximumFractionDigits: 1 }"
        :trend="-0.08"
        trend-label="vs last week"
        lower-is-better
      />
      <Scorecard
        title="Signups"
        :value="96"
        :trend="0"
        trend-label="vs yesterday"
      />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Description</h3>
    <Scorecard
      title="Recurring revenue"
      :value="182400"
      :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
      :trend="0.031"
      trend-label="vs last quarter"
      description="Billed across 312 active plans"
      class="w-full max-w-xs"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Loading</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Scorecard title="Pending orders" loading />
      <Scorecard
        title="Net revenue"
        :trend="0"
        trend-label="vs last month"
        description="Net of refunds and fees"
        loading
      />
    </div>
  </section>
</template>

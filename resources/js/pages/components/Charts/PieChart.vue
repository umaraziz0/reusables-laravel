<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import {
  chartsBarChart,
  chartsPieChart,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import Heading from '@/components/Heading.vue';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PieChart } from '@/components/ui/chart';
import { Scorecard } from '@/components/ui/scorecard';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';

// --- Props --- //

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Charts',
          href: chartsBarChart(),
        },
        {
          title: 'Pie Chart',
          href: chartsPieChart(),
        },
      ],
    },
  ],
});

// --- Constants --- //

const visitorsByBrowser = [
  { browser: 'Chrome', visitors: 275 },
  { browser: 'Safari', visitors: 200 },
  { browser: 'Firefox', visitors: 187 },
  { browser: 'Edge', visitors: 173 },
  { browser: 'Other', visitors: 90 },
];

const revenueByPlan = [
  { plan: 'Starter', revenue: 6300 },
  { plan: 'Team', revenue: 14_500 },
  { plan: 'Enterprise', revenue: 22_000 },
];

/** Opera has no data and Brave had no visitors, so neither gets a slice. */
const visitorsWithGaps = [
  { browser: 'Chrome', visitors: 275 },
  { browser: 'Opera', visitors: null },
  { browser: 'Safari', visitors: 200 },
  { browser: 'Brave', visitors: 0 },
  { browser: 'Firefox', visitors: 187 },
];

const currency: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
};
</script>

<template>
  <Head title="Pie Chart" />

  <Heading
    title="Pie Chart"
    description="Shares of a whole as a donut or pie, built on vue-echarts and themed from the app's chart colours"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
    <PieChart
      title="Visitors by browser"
      :data="visitorsByBrowser"
      index="browser"
      category="visitors"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Pie</h3>
    <PieChart
      title="Visitors by browser, pie"
      :data="visitorsByBrowser"
      index="browser"
      category="visitors"
      variant="pie"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Custom colours</h3>
    <PieChart
      title="Revenue by plan, custom colours"
      :data="revenueByPlan"
      index="plan"
      category="revenue"
      :colors="['var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']"
      :value-format="currency"
      class="h-64"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Formatted values</h3>
    <PieChart
      title="Revenue by plan"
      :data="revenueByPlan"
      index="plan"
      category="revenue"
      :value-format="currency"
      class="h-64"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Missing and zero values
    </h3>
    <PieChart
      title="Visitors by browser, with gaps"
      :data="visitorsWithGaps"
      index="browser"
      category="visitors"
      class="h-64"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Without legend</h3>
    <PieChart
      title="Visitors by browser, minimal"
      :data="visitorsByBrowser"
      index="browser"
      category="visitors"
      :show-legend="false"
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Loading</h3>
    <PieChart
      title="Sessions by device"
      :data="[]"
      index="device"
      category="sessions"
      loading
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Empty</h3>
    <PieChart
      title="Churned accounts by reason"
      :data="[]"
      index="reason"
      category="accounts"
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Dashboard</h3>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Scorecard
          title="Revenue"
          :value="42_800"
          :format="{ ...currency, maximumFractionDigits: 0 }"
          :trend="0.083"
          trend-label="vs last month"
        />
        <Scorecard title="Visitors" :value="925" />
      </div>
      <Card class="lg:col-span-2">
        <CardHeader>
          <CardTitle>Revenue by plan</CardTitle>
          <CardDescription>This month</CardDescription>
        </CardHeader>
        <CardContent>
          <PieChart
            title="Revenue by plan, this month"
            :data="revenueByPlan"
            index="plan"
            category="revenue"
            :value-format="currency"
            class="h-64"
          />
        </CardContent>
      </Card>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import { chartsBarChart } from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import Heading from '@/components/Heading.vue';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BarChart } from '@/components/ui/chart';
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
          title: 'Bar Chart',
          href: chartsBarChart(),
        },
      ],
    },
  ],
});

// --- Constants --- //

const monthlyRevenue = [
  { month: 'Jan', revenue: 18_600, costs: 8000 },
  { month: 'Feb', revenue: 30_500, costs: 20_000 },
  { month: 'Mar', revenue: 23_700, costs: 12_000 },
  { month: 'Apr', revenue: 7300, costs: 19_000 },
  { month: 'May', revenue: 20_900, costs: 13_000 },
  { month: 'Jun', revenue: 21_400, costs: 14_000 },
];

const trafficBySource = [
  { source: 'Search', visits: 4820 },
  { source: 'Direct', visits: 3150 },
  { source: 'Social', visits: 2210 },
  { source: 'Email', visits: 1480 },
  { source: 'Referral', visits: 760 },
];

const ticketsByWeek = [
  { week: 'W1', open: 12, pending: 8, resolved: 40 },
  { week: 'W2', open: 18, pending: 6, resolved: 35 },
  { week: 'W3', open: 9, pending: 11, resolved: 52 },
  { week: 'W4', open: 15, pending: 4, resolved: 47 },
];

const conversionByChannel = [
  { channel: 'Search', rate: 0.042 },
  { channel: 'Email', rate: 0.067 },
  { channel: 'Social', rate: 0.018 },
  { channel: 'Referral', rate: 0.053 },
];

const currency: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
};
</script>

<template>
  <Head title="Bar Chart" />

  <Heading
    title="Bar Chart"
    description="Bars for one or more series of rows, built on vue-echarts and themed from the app's chart colours"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
    <BarChart
      title="Visits by traffic source"
      :data="trafficBySource"
      index="source"
      :categories="[{ key: 'visits', label: 'Visits' }]"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Multiple series</h3>
    <BarChart
      title="Revenue and costs by month"
      :data="monthlyRevenue"
      index="month"
      :categories="[
        { key: 'revenue', label: 'Revenue' },
        { key: 'costs', label: 'Costs' },
      ]"
      :value-format="currency"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Stacked</h3>
    <BarChart
      title="Support tickets by week and status"
      :data="ticketsByWeek"
      index="week"
      :categories="[
        { key: 'resolved', label: 'Resolved' },
        { key: 'pending', label: 'Pending' },
        { key: 'open', label: 'Open' },
      ]"
      stacked
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Horizontal</h3>
    <BarChart
      title="Visits by traffic source, horizontal"
      :data="trafficBySource"
      index="source"
      :categories="[{ key: 'visits', label: 'Visits' }]"
      horizontal
      class="h-64"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Formatted values</h3>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <BarChart
        title="Revenue by month in US dollars"
        :data="monthlyRevenue"
        index="month"
        :categories="[{ key: 'revenue', label: 'Revenue' }]"
        :value-format="currency"
        class="h-64"
      />
      <BarChart
        title="Conversion rate by channel"
        :data="conversionByChannel"
        index="channel"
        :categories="[{ key: 'rate', label: 'Conversion rate' }]"
        :value-format="{ style: 'percent', maximumFractionDigits: 1 }"
        class="h-64"
      />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Data labels</h3>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <BarChart
        title="Visits by traffic source, labelled"
        :data="trafficBySource"
        index="source"
        :categories="[{ key: 'visits', label: 'Visits' }]"
        :show-grid="false"
        show-labels
        class="h-64"
      />
      <BarChart
        title="Support tickets by week and status, labelled"
        :data="ticketsByWeek"
        index="week"
        :categories="[
          { key: 'resolved', label: 'Resolved' },
          { key: 'pending', label: 'Pending' },
          { key: 'open', label: 'Open' },
        ]"
        stacked
        show-labels
        class="h-64"
      />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Without legend or grid
    </h3>
    <BarChart
      title="Revenue by month, minimal"
      :data="monthlyRevenue"
      index="month"
      :categories="[
        { key: 'revenue', label: 'Revenue', color: 'var(--chart-2)' },
      ]"
      :value-format="currency"
      :show-legend="false"
      :show-grid="false"
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Loading</h3>
    <BarChart
      title="Orders by month"
      :data="[]"
      index="month"
      :categories="['revenue']"
      loading
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Empty</h3>
    <BarChart
      title="Refunds by month"
      :data="[]"
      index="month"
      :categories="['refunds']"
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Dashboard</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Scorecard
        title="Revenue"
        :value="122_400"
        :format="{ ...currency, maximumFractionDigits: 0 }"
        :trend="0.024"
        trend-label="vs last half"
      />
      <Scorecard title="Visits" :value="12_420" />
      <Scorecard title="Resolved tickets" :value="174" />
    </div>
    <Card>
      <CardHeader>
        <CardTitle>Revenue and costs</CardTitle>
        <CardDescription>January to June</CardDescription>
      </CardHeader>
      <CardContent>
        <BarChart
          title="Revenue and costs, January to June"
          :data="monthlyRevenue"
          index="month"
          :categories="[
            { key: 'revenue', label: 'Revenue' },
            { key: 'costs', label: 'Costs' },
          ]"
          :value-format="currency"
          stacked
          class="h-64"
        />
      </CardContent>
    </Card>
  </section>
</template>

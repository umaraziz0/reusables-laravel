<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import {
  chartsAreaChart,
  chartsBarChart,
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
import { AreaChart } from '@/components/ui/chart';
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
          title: 'Area Chart',
          href: chartsAreaChart(),
        },
      ],
    },
  ],
});

// --- Constants --- //

const visitorsByMonth = [
  { month: 'Jan', desktop: 186, mobile: 80 },
  { month: 'Feb', desktop: 305, mobile: 200 },
  { month: 'Mar', desktop: 237, mobile: 120 },
  { month: 'Apr', desktop: 73, mobile: 190 },
  { month: 'May', desktop: 209, mobile: 130 },
  { month: 'Jun', desktop: 214, mobile: 140 },
];

const revenueByPlan = [
  { month: 'Jan', starter: 4200, team: 9800, enterprise: 15_000 },
  { month: 'Feb', starter: 4600, team: 10_400, enterprise: 15_000 },
  { month: 'Mar', starter: 5100, team: 11_900, enterprise: 18_500 },
  { month: 'Apr', starter: 4900, team: 12_600, enterprise: 18_500 },
  { month: 'May', starter: 5600, team: 13_800, enterprise: 22_000 },
  { month: 'Jun', starter: 6300, team: 14_500, enterprise: 22_000 },
];

const conversionByWeek = [
  { week: 'W1', rate: 0.031 },
  { week: 'W2', rate: 0.036 },
  { week: 'W3', rate: 0.029 },
  { week: 'W4', rate: 0.042 },
  { week: 'W5', rate: 0.047 },
  { week: 'W6', rate: 0.044 },
];

/**
 * Signups have no data on two days, so the line and area break there, and
 * Thursday, with no neighbour, shows as a point.
 */
const signupsByDay = [
  { day: 'Mon', signups: 42, invites: 18 },
  { day: 'Tue', signups: 58, invites: 22 },
  { day: 'Wed', signups: null, invites: 25 },
  { day: 'Thu', signups: 61, invites: 30 },
  { day: 'Fri', signups: null, invites: 27 },
  { day: 'Sat', signups: 30, invites: 12 },
  { day: 'Sun', signups: 26, invites: 10 },
];

const devices = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
] as const;

const currency: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
};
</script>

<template>
  <Head title="Area Chart" />

  <Heading
    title="Area Chart"
    description="Filled lines for one or more series of rows, built on vue-echarts and themed from the app's chart colours"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
    <AreaChart
      title="Desktop visitors by month"
      :data="visitorsByMonth"
      index="month"
      :categories="[{ key: 'desktop', label: 'Desktop' }]"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Multiple series</h3>
    <AreaChart
      title="Visitors by month and device"
      :data="visitorsByMonth"
      index="month"
      :categories="[...devices]"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Stacked</h3>
    <AreaChart
      title="Revenue by month and plan"
      :data="revenueByPlan"
      index="month"
      :categories="[
        { key: 'starter', label: 'Starter' },
        { key: 'team', label: 'Team' },
        { key: 'enterprise', label: 'Enterprise' },
      ]"
      :value-format="currency"
      stacked
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Curves</h3>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <AreaChart
        title="Visitors by month, smooth"
        :data="visitorsByMonth"
        index="month"
        :categories="[...devices]"
        class="h-56"
      />
      <AreaChart
        title="Visitors by month, linear"
        :data="visitorsByMonth"
        index="month"
        :categories="[...devices]"
        curve="linear"
        class="h-56"
      />
      <AreaChart
        title="Visitors by month, step"
        :data="visitorsByMonth"
        index="month"
        :categories="[...devices]"
        curve="step"
        class="h-56"
      />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Formatted values</h3>
    <AreaChart
      title="Conversion rate by week"
      :data="conversionByWeek"
      index="week"
      :categories="[{ key: 'rate', label: 'Conversion rate' }]"
      :value-format="{ style: 'percent', maximumFractionDigits: 1 }"
      class="h-64"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Missing values</h3>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <AreaChart
        title="Signups and invites by day"
        :data="signupsByDay"
        index="day"
        :categories="[
          { key: 'signups', label: 'Signups' },
          { key: 'invites', label: 'Invites' },
        ]"
        curve="linear"
        class="h-64"
      />
      <AreaChart
        title="Signups and invites by day, stacked"
        :data="signupsByDay"
        index="day"
        :categories="[
          { key: 'invites', label: 'Invites' },
          { key: 'signups', label: 'Signups' },
        ]"
        curve="linear"
        stacked
        class="h-64"
      />
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Without legend or grid
    </h3>
    <AreaChart
      title="Desktop visitors by month, minimal"
      :data="visitorsByMonth"
      index="month"
      :categories="[
        { key: 'desktop', label: 'Desktop', color: 'var(--chart-2)' },
      ]"
      :show-legend="false"
      :show-grid="false"
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Loading</h3>
    <AreaChart
      title="Sessions by month"
      :data="[]"
      index="month"
      :categories="['sessions']"
      loading
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Empty</h3>
    <AreaChart
      title="Churned accounts by month"
      :data="[]"
      index="month"
      :categories="['churned']"
      class="h-48"
    />
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Dashboard</h3>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Scorecard
        title="Revenue"
        :value="248_900"
        :format="{ ...currency, maximumFractionDigits: 0 }"
        :trend="0.083"
        trend-label="vs last half"
      />
      <Scorecard title="Visitors" :value="2_090" />
      <Scorecard
        title="Conversion"
        :value="0.044"
        :format="{ style: 'percent', maximumFractionDigits: 1 }"
      />
    </div>
    <Card>
      <CardHeader>
        <CardTitle>Revenue by plan</CardTitle>
        <CardDescription>January to June</CardDescription>
      </CardHeader>
      <CardContent>
        <AreaChart
          title="Revenue by plan, January to June"
          :data="revenueByPlan"
          index="month"
          :categories="[
            { key: 'starter', label: 'Starter' },
            { key: 'team', label: 'Team' },
            { key: 'enterprise', label: 'Enterprise' },
          ]"
          :value-format="currency"
          stacked
          class="h-64"
        />
      </CardContent>
    </Card>
  </section>
</template>

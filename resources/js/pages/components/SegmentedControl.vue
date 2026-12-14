<script setup lang="ts">
import type { SegmentedControlValueChangeReason } from '@/components/ui/segmented-control';

import { Head } from '@inertiajs/vue3';
import {
  LayoutGrid,
  List,
  Monitor,
  Moon,
  SquareKanban,
  Sun,
} from '@lucide/vue';
import { ref } from 'vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import {
  createSegmentedControlController,
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { segmentedControl } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Segmented Control',
          href: segmentedControl().url,
        },
      ],
    },
  ],
});

// --- State --- //

const rangeController = createSegmentedControlController();
const selectedRange = ref<string | null>('week');

const lastRangeChangeReason = ref<SegmentedControlValueChangeReason | null>(
  null,
);

const submittedPreferences = ref<string | null>(null);

const subscription = ref<string | null>('team');

const subscriptionNotice = ref<string | null>(null);

// --- Methods --- //

const recordRangeChange = (
  _value: string | null,
  details: { reason: SegmentedControlValueChangeReason },
): void => {
  lastRangeChangeReason.value = details.reason;
};

const submitPreferences = (event: Event): void => {
  const data = new FormData(event.currentTarget as HTMLFormElement);

  submittedPreferences.value = `theme=${String(data.get('theme'))}, density=${String(data.get('density'))}, digest=${String(data.get('digest'))}`;
};

const keepSubscriptionWithoutSales = (
  value: string | null,
  details: { cancel: () => void },
): void => {
  if (value === 'enterprise') {
    details.cancel();

    subscriptionNotice.value =
      'Enterprise needs a call with sales, so the plan stays on Team.';

    return;
  }

  subscriptionNotice.value = null;
};
</script>

<template>
  <Head title="Segmented Control" />

  <Heading
    title="Segmented Control"
    description="Pick one of a few options from a row of buttons"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Default</h3>
    <Field class="max-w-md">
      <FieldLabel>View</FieldLabel>
      <SegmentedControl default-value="list">
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
        <SegmentedControlItem value="board">Board</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">With icons</h3>
    <div class="flex flex-wrap items-center gap-4">
      <SegmentedControl aria-label="Theme" default-value="system">
        <SegmentedControlItem value="light"><Sun />Light</SegmentedControlItem>
        <SegmentedControlItem value="dark"><Moon />Dark</SegmentedControlItem>
        <SegmentedControlItem value="system">
          <Monitor />System
        </SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="Layout" default-value="list">
        <SegmentedControlItem value="list" aria-label="List" class="px-2">
          <List />
        </SegmentedControlItem>
        <SegmentedControlItem value="grid" aria-label="Grid" class="px-2">
          <LayoutGrid />
        </SegmentedControlItem>
        <SegmentedControlItem value="board" aria-label="Board" class="px-2">
          <SquareKanban />
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Vertical</h3>
    <SegmentedControl
      aria-label="Vertical alignment"
      orientation="vertical"
      default-value="middle"
    >
      <SegmentedControlItem value="top">Top</SegmentedControlItem>
      <SegmentedControlItem value="middle">Middle</SegmentedControlItem>
      <SegmentedControlItem value="bottom">Bottom</SegmentedControlItem>
    </SegmentedControl>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>
    <div class="flex flex-col items-start gap-4">
      <SegmentedControl
        aria-label="Disabled theme"
        default-value="system"
        disabled
      >
        <SegmentedControlItem value="light">Light</SegmentedControlItem>
        <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
        <SegmentedControlItem value="system">System</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="Billing period" default-value="monthly">
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
        <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
        <SegmentedControlItem value="lifetime" disabled>
          Lifetime
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Controlled</h3>
    <div class="flex flex-wrap items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        @click="rangeController.setValue('month')"
      >
        Show month
      </Button>
      <span class="text-sm text-muted-foreground">
        Current value: {{ selectedRange }}
      </span>
      <span class="text-sm text-muted-foreground">
        Last change: {{ lastRangeChangeReason ?? 'none' }}
      </span>
    </div>
    <SegmentedControl
      v-model:value="selectedRange"
      aria-label="Range"
      :controller="rangeController"
      @value-change="recordRangeChange"
    >
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Form</h3>
    <form
      id="preferences-form"
      data-test="preferences-form"
      class="flex max-w-md flex-col gap-4"
      @submit.prevent="submitPreferences"
    >
      <Field>
        <FieldLabel>Theme</FieldLabel>
        <SegmentedControl name="theme" required default-value="system">
          <SegmentedControlItem value="light">Light</SegmentedControlItem>
          <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
          <SegmentedControlItem value="system">System</SegmentedControlItem>
        </SegmentedControl>
        <FieldDescription>
          System follows your device's setting.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Density</FieldLabel>
        <SegmentedControl name="density" default-value="comfortable">
          <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
          <SegmentedControlItem value="comfortable">
            Comfortable
          </SegmentedControlItem>
        </SegmentedControl>
      </Field>
      <div class="flex items-center gap-2">
        <Button type="submit" size="sm">Save</Button>
        <Button type="reset" variant="outline" size="sm">Reset</Button>
      </div>
      <p v-if="submittedPreferences" class="text-sm text-muted-foreground">
        Saved {{ submittedPreferences }}
      </p>
    </form>
    <Field class="max-w-md">
      <FieldLabel>Email digest</FieldLabel>
      <SegmentedControl
        data-test="digest-control"
        name="digest"
        form="preferences-form"
        default-value="weekly"
      >
        <SegmentedControlItem value="daily">Daily</SegmentedControlItem>
        <SegmentedControlItem value="weekly">Weekly</SegmentedControlItem>
        <SegmentedControlItem value="never">Never</SegmentedControlItem>
      </SegmentedControl>
      <FieldDescription>
        Outside the form, joined to it with the form prop.
      </FieldDescription>
    </Field>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Cancel a change (choosing Enterprise is refused)
    </h3>
    <SegmentedControl
      v-model:value="subscription"
      aria-label="Subscription"
      @value-change="keepSubscriptionWithoutSales"
    >
      <SegmentedControlItem value="starter">Starter</SegmentedControlItem>
      <SegmentedControlItem value="team">Team</SegmentedControlItem>
      <SegmentedControlItem value="enterprise">Enterprise</SegmentedControlItem>
    </SegmentedControl>
    <p v-if="subscriptionNotice" class="text-sm text-muted-foreground">
      {{ subscriptionNotice }}
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Read-only (arrow keys move focus without changing the value)
    </h3>
    <SegmentedControl aria-label="Plan" default-value="pro" read-only>
      <SegmentedControlItem value="free">Free</SegmentedControlItem>
      <SegmentedControlItem value="pro">Pro</SegmentedControlItem>
      <SegmentedControlItem value="team">Team</SegmentedControlItem>
    </SegmentedControl>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      No loop (arrow keys stop at the ends)
    </h3>
    <SegmentedControl aria-label="Sort" default-value="newest" :loop="false">
      <SegmentedControlItem value="newest">Newest</SegmentedControlItem>
      <SegmentedControlItem value="oldest">Oldest</SegmentedControlItem>
      <SegmentedControlItem value="popular">Popular</SegmentedControlItem>
    </SegmentedControl>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Follow hover (the indicator tracks the pointer)
    </h3>
    <SegmentedControl aria-label="Chart type" default-value="line" follow-hover>
      <SegmentedControlItem value="line">Line</SegmentedControlItem>
      <SegmentedControlItem value="bar">Bar</SegmentedControlItem>
      <SegmentedControlItem value="area">Area</SegmentedControlItem>
      <SegmentedControlItem value="pie">Pie</SegmentedControlItem>
    </SegmentedControl>
  </section>
</template>

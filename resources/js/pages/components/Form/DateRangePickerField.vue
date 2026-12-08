<script setup lang="ts">
import type { DateRange } from '@/components/form/DateRangePickerField.vue';

import { Head } from '@inertiajs/vue3';
import { addDays, endOfMonth, startOfMonth, todayDate } from '@ui-sdk/vue/date';
import { ref } from 'vue';

import {
  formDateRangePickerField,
  formInputField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import DateRangePickerField from '@/components/form/DateRangePickerField.vue';
import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { DatePickerPreset } from '@/components/ui/date-picker';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';

// --- Props --- //

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Form',
          href: formInputField(),
        },
        {
          title: 'Date Range Picker Field',
          href: formDateRangePickerField(),
        },
      ],
    },
  ],
});

// --- Constants --- //

const today = todayDate();

const presets = [
  { label: 'Last 7 days', value: [addDays(today, -6), today] },
  { label: 'Last 30 days', value: [addDays(today, -29), today] },
  { label: 'This month', value: [startOfMonth(today), endOfMonth(today)] },
] satisfies Array<{ label: string; value: DateRange }>;

// --- Refs --- //

const stay = ref<DateRange | null>(null);

const submitted = ref<string>();

// --- Methods --- //

function submit(event: Event): void {
  const data = new FormData(event.currentTarget as HTMLFormElement);

  submitted.value = `check_in=${String(data.get('check_in') ?? '')} check_out=${String(data.get('check_out') ?? '')}`;
}
</script>

<template>
  <Head title="Date Range Picker Field" />

  <Heading
    title="Date Range Picker Field"
    description="A start and end date with a two-month calendar, submitting ISO dates"
  />

  <div class="grid grid-cols-1 gap-6 md:items-start xl:grid-cols-2">
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default</h3>

      <DateRangePickerField
        v-model="stay"
        label="Stay"
        name="stay"
        :description="`Current value: ${stay?.join(' → ') ?? ''}`"
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default value</h3>

      <DateRangePickerField
        label="Campaign"
        name="campaign"
        :default-value="['2026-10-16', '2026-10-31']"
        clearable
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Error</h3>

      <DateRangePickerField
        label="Leave"
        name="leave"
        description="The first and last day you're away."
        error="Choose your leave dates."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>

      <DateRangePickerField
        label="Billing period"
        name="billing_period"
        :default-value="['2026-01-01', '2026-01-31']"
        disabled
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Min and max</h3>

      <DateRangePickerField
        label="Delivery window"
        name="delivery_window"
        :min="today"
        :max="addDays(today, 60)"
        description="Within the next 60 days."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Unavailable weekends
      </h3>

      <DateRangePickerField
        label="Sprint"
        name="sprint"
        :unavailable="{ weekday: [0, 6] }"
        description="Weekends can't start or end the range."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Range limits and one month
      </h3>

      <DateRangePickerField
        label="Booking"
        name="booking"
        :min="today"
        :min-days="2"
        :max-days="14"
        :months="1"
        description="2 to 14 days, from today."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Presets</h3>

      <DateRangePickerField label="Report period" name="report_period">
        <template #presets>
          <div class="flex flex-wrap gap-1 border-t pt-3">
            <DatePickerPreset
              v-for="preset in presets"
              :key="preset.label"
              :value="preset.value"
            >
              {{ preset.label }}
            </DatePickerPreset>
          </div>
        </template>
      </DateRangePickerField>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Separate names in a form
      </h3>

      <form class="space-y-3" @submit.prevent="submit">
        <DateRangePickerField
          label="Trip"
          name="trip"
          start-name="check_in"
          end-name="check_out"
          required
        />

        <Button type="submit" size="sm">Submit</Button>

        <p v-if="submitted !== undefined" class="text-sm text-muted-foreground">
          Submitted {{ submitted }}
        </p>
      </form>
    </div>
  </div>
</template>

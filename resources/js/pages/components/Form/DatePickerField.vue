<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { addDays, todayDate } from '@ui-sdk/vue/date';
import { ref } from 'vue';

import {
  formDatePickerField,
  formInputField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import DatePickerField from '@/components/form/DatePickerField.vue';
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
          title: 'Date Picker Field',
          href: formDatePickerField(),
        },
      ],
    },
  ],
});

// --- Constants --- //

const today = todayDate();

// --- Refs --- //

const dueDate = ref<string | null>(null);

const submitted = ref<string>();

// --- Methods --- //

function submit(event: Event): void {
  const form = event.currentTarget as HTMLFormElement;

  submitted.value = String(new FormData(form).get('start_date') ?? '');
}
</script>

<template>
  <Head title="Date Picker Field" />

  <Heading
    title="Date Picker Field"
    description="A labelled date input with a calendar popup, submitting an ISO date"
  />

  <div
    class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start 2xl:grid-cols-3"
  >
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default</h3>

      <DatePickerField
        v-model="dueDate"
        label="Due date"
        name="due_date"
        :description="`Current value: ${dueDate ?? ''}`"
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default value</h3>

      <DatePickerField
        label="Invoice date"
        name="invoice_date"
        default-value="2026-10-16"
        description="Type a date in your locale's order, or pick one."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Error</h3>

      <DatePickerField
        label="Renewal date"
        name="renewal_date"
        description="When the plan renews."
        error="Choose a renewal date."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>

      <DatePickerField
        label="Created on"
        name="created_on"
        default-value="2026-01-05"
        disabled
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Min and max</h3>

      <DatePickerField
        label="Delivery date"
        name="delivery_date"
        :min="today"
        :max="addDays(today, 30)"
        description="Within the next 30 days."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Unavailable weekends
      </h3>

      <DatePickerField
        label="Meeting date"
        name="meeting_date"
        :unavailable="{ weekday: [0, 6] }"
        description="Weekdays only."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Clearable</h3>

      <DatePickerField
        label="Reminder"
        name="reminder"
        :default-value="today"
        clearable
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Presets</h3>

      <DatePickerField label="Follow up on" name="follow_up_on">
        <template #presets>
          <div class="flex flex-wrap gap-1 border-t pt-3">
            <DatePickerPreset :value="today">Today</DatePickerPreset>
            <DatePickerPreset :value="addDays(today, 1)">
              Tomorrow
            </DatePickerPreset>
            <DatePickerPreset :value="addDays(today, 7)">
              In a week
            </DatePickerPreset>
          </div>
        </template>
      </DatePickerField>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Hidden label</h3>

      <DatePickerField label="Filter by date" name="filter_date" hide-label />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Required in a form
      </h3>

      <form class="space-y-3" @submit.prevent="submit">
        <DatePickerField label="Start date" name="start_date" required />

        <Button type="submit" size="sm">Submit</Button>

        <p v-if="submitted !== undefined" class="text-sm text-muted-foreground">
          Submitted start_date={{ submitted }}
        </p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { ref } from 'vue';

import {
  formInputField,
  formNumberField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import NumberField from '@/components/form/NumberField.vue';
import Heading from '@/components/Heading.vue';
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
          title: 'Number Field',
          href: formNumberField(),
        },
      ],
    },
  ],
});

const quantity = ref<number | null>(1);
</script>

<template>
  <Head title="Number Field" />

  <Heading
    title="Number Field"
    description="A labelled number input with step buttons, description and error feedback"
  />

  <div
    class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start 2xl:grid-cols-3"
  >
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default</h3>

      <NumberField
        v-model="quantity"
        label="Quantity"
        name="quantity"
        :description="`Current value: ${quantity ?? 'empty'}`"
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Min and max</h3>

      <NumberField
        label="Guests"
        name="guests"
        :default-value="2"
        :min="1"
        :max="8"
        description="Tables seat 1 to 8 guests."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Currency</h3>

      <NumberField
        label="Price"
        name="price"
        :default-value="19.99"
        :min="0"
        :step="0.01"
        :large-step="1"
        :format="{ style: 'currency', currency: 'USD' }"
        description="Steps by a cent, or by a dollar with Shift. The form submits 19.99."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Error</h3>

      <NumberField
        label="Tickets"
        name="tickets"
        :default-value="5"
        :min="1"
        error="Only 4 tickets are left."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>

      <NumberField
        label="Stock"
        name="stock"
        :default-value="3"
        disabled
        description="Sold out. You can't change the quantity."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Read-only</h3>

      <NumberField
        label="Seats included"
        name="seats"
        :default-value="5"
        readonly
        description="Set by your plan."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Required</h3>

      <NumberField
        label="Age"
        name="age"
        :min="18"
        :max="120"
        placeholder="18 or over"
        required
      />
    </div>
  </div>
</template>

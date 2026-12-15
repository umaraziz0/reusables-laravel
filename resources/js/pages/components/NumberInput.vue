<script setup lang="ts">
import type { NumberInputValueChangeReason } from '@/components/ui/number-input';

import { Form, Head } from '@inertiajs/vue3';
import { PlusIcon } from '@lucide/vue';
import { useId, ref } from 'vue';

import NumberInputPreviewController from '@/actions/App/Http/Controllers/NumberInputPreviewController';
import FieldFeedback from '@/components/form/FieldFeedback.vue';
import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import {
  createNumberInputController,
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from '@/components/ui/number-input';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { numberInput } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Number Input',
          href: numberInput().url,
        },
      ],
    },
  ],
});

// --- Types --- //

type FormattedField = {
  label: string;
  defaultValue: number;
  step: number;
  format: Intl.NumberFormatOptions;
  locale?: string;
};

// --- Constants --- //

const FORMATTED_FIELDS: Array<FormattedField> = [
  {
    label: 'Price',
    defaultValue: 19.99,
    step: 0.01,
    format: { style: 'currency', currency: 'USD' },
  },
  {
    label: 'Discount',
    defaultValue: 0.15,
    step: 0.01,
    format: { style: 'percent' },
  },
  {
    label: 'Weight',
    defaultValue: 2.5,
    step: 0.1,
    format: { style: 'unit', unit: 'kilogram' },
  },
];

const LOCALE_FIELDS: Array<FormattedField> = [
  {
    label: 'Preis',
    locale: 'de-DE',
    defaultValue: 1234.5,
    step: 0.01,
    format: { style: 'currency', currency: 'EUR' },
  },
  {
    label: 'Budget',
    locale: 'en-IN',
    defaultValue: 1_234_567,
    step: 1000,
    format: { style: 'currency', currency: 'INR', maximumFractionDigits: 0 },
  },
];

const FRAME_FIELDS = [
  { label: 'X position', handle: 'X', defaultValue: 120 },
  { label: 'Y position', handle: 'Y', defaultValue: 48 },
  { label: 'Width', handle: 'W', defaultValue: 320, min: 0 },
  { label: 'Height', handle: 'H', defaultValue: 240, min: 0 },
];

// --- State --- //

const orderFormId = useId();

const frameTitleId = useId();

const ticketsInputId = useId();

const committedQuantity = ref<string | null>(null);

const servings = ref<number | null>(4);

const lastServingsChange = ref<NumberInputValueChangeReason | null>(null);

const zoom = createNumberInputController();

const zoomReading = ref<string | null>(null);

const acceptedAge = ref<string | null>(null);

const submittedOrder = ref<string | null>(null);

// --- Methods --- //

const recordServingsChange = (
  _value: number | null,
  details: { reason: NumberInputValueChangeReason },
): void => {
  lastServingsChange.value = details.reason;
};

const readZoom = (): void => {
  zoomReading.value = `Zoom is ${zoom.getValue() ?? 'empty'}%.`;
};

const submitAge = (event: Event): void => {
  const data = new FormData(event.currentTarget as HTMLFormElement);

  acceptedAge.value = `Age ${String(data.get('age'))} accepted.`;
};

const submitOrder = (event: Event): void => {
  const data = [...new FormData(event.currentTarget as HTMLFormElement)].map(
    ([name, value]) => `${name}=${String(value)}`,
  );

  submittedOrder.value = `Submitted ${data.join(', ')}`;
};
</script>

<template>
  <Head title="Number Input" />

  <Heading
    title="Number Input"
    description="A numeric field that steps with the arrow keys or its buttons, clamps to its bounds, and formats for a locale"
  />

  <div
    class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start 2xl:grid-cols-3"
  >
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
      <Field>
        <NumberInput
          data-test="quantity"
          name="quantity"
          :default-value="1"
          :min="1"
          @value-commit="
            (value) => (committedQuantity = `Committed ${value ?? 'empty'}.`)
          "
        >
          <NumberInputScrubArea :pixels-per-step="4">
            <FieldLabel>Quantity</FieldLabel>
            <NumberInputScrubAreaCursor />
          </NumberInputScrubArea>
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>
          {{
            committedQuantity ??
            'Drag the label sideways, type, press ArrowUp or ArrowDown, or hold a button.'
          }}
        </FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Min and max</h3>
      <Field>
        <FieldLabel>Guests</FieldLabel>
        <NumberInput data-test="guests" :default-value="2" :min="1" :max="8">
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>
          Tables seat 1 to 8 guests. Type 20 and press Enter to clamp it.
        </FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Step and large step
      </h3>
      <Field>
        <FieldLabel>Hours</FieldLabel>
        <NumberInput
          data-test="hours"
          :default-value="1.5"
          :min="0"
          :max="24"
          :step="0.25"
          :large-step="1"
          :small-step="0.05"
        >
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>
          Steps by 0.25. Shift steps by 1, Alt (Option) by 0.05, and Home and
          End go to 0 and 24.
        </FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Format</h3>
      <div class="space-y-4">
        <Field v-for="field in FORMATTED_FIELDS" :key="field.label">
          <FieldLabel>{{ field.label }}</FieldLabel>
          <NumberInput
            :default-value="field.defaultValue"
            :step="field.step"
            :format="field.format"
            :min="0"
          >
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputControl />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
        </Field>
      </div>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Locale</h3>
      <div class="space-y-4">
        <Field v-for="field in LOCALE_FIELDS" :key="field.label">
          <FieldLabel>{{ field.label }}</FieldLabel>
          <NumberInput
            :default-value="field.defaultValue"
            :step="field.step"
            :format="field.format"
            :locale="field.locale"
            :min="0"
          >
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputControl />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
          <FieldDescription>Formatted for {{ field.locale }}.</FieldDescription>
        </Field>
      </div>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Mouse wheel</h3>
      <Field>
        <FieldLabel>Font size</FieldLabel>
        <NumberInput :default-value="16" :min="8" :max="72" wheel>
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription
          >Focus the input, then scroll over it.</FieldDescription
        >
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Scrub area</h3>
      <div
        role="group"
        :aria-labelledby="frameTitleId"
        class="space-y-3 rounded-lg border p-4"
      >
        <p :id="frameTitleId" class="text-sm font-medium">Frame</p>
        <div class="grid grid-cols-2 gap-3">
          <NumberInput
            v-for="field in FRAME_FIELDS"
            :key="field.label"
            :default-value="field.defaultValue"
            :min="field.min"
          >
            <NumberInputGroup>
              <NumberInputScrubArea
                :pixels-per-step="1"
                class="h-full ps-3 text-xs font-medium text-muted-foreground"
              >
                <span aria-hidden="true">{{ field.handle }}</span>
                <NumberInputScrubAreaCursor />
              </NumberInputScrubArea>
              <NumberInputControl
                :aria-label="field.label"
                class="ps-2 text-start"
              />
            </NumberInputGroup>
          </NumberInput>
        </div>
        <p class="text-sm text-muted-foreground">
          Drag a letter sideways. Shift takes larger steps, Alt (Option) smaller
          ones.
        </p>
      </div>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>
      <Field>
        <FieldLabel>Quantity</FieldLabel>
        <NumberInput data-test="disabled" :default-value="3" disabled>
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>
          Sold out. You can't change the quantity.
        </FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Read-only</h3>
      <Field>
        <FieldLabel>Seats included</FieldLabel>
        <NumberInput data-test="read-only" :default-value="5" read-only>
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>Set by your plan.</FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Required</h3>
      <form data-test="age-form" class="space-y-3" @submit.prevent="submitAge">
        <Field>
          <FieldLabel>Age</FieldLabel>
          <NumberInput data-test="age" name="age" required :min="18" :max="120">
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputControl />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
          <FieldError match="valueMissing">Enter your age.</FieldError>
        </Field>
        <Button type="submit">Continue</Button>
        <p
          v-if="acceptedAge"
          role="status"
          class="text-sm text-muted-foreground"
        >
          {{ acceptedAge }}
        </p>
      </form>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Server error</h3>
      <Form
        v-slot="{ errors, processing }"
        v-bind="NumberInputPreviewController.store.form()"
        data-test="booking-form"
        class="space-y-3"
      >
        <Field :invalid="errors.tickets ? true : undefined">
          <FieldLabel>Tickets</FieldLabel>
          <NumberInput
            data-test="tickets"
            name="tickets"
            :default-value="1"
            :min="1"
          >
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputControl :id="ticketsInputId" />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
          <FieldFeedback
            :id="ticketsInputId"
            description="Only the server knows how many are left. Ask for 5 to see its error."
            :error="errors.tickets"
          />
        </Field>
        <Button type="submit" :disabled="processing">Book</Button>
      </Form>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Controlled</h3>
      <Field>
        <FieldLabel>Servings</FieldLabel>
        <NumberInput
          v-model:value="servings"
          :min="1"
          :max="12"
          @value-change="recordServingsChange"
        >
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>
          Value: <span class="font-mono">{{ servings ?? 'empty' }}</span>
          <template v-if="lastServingsChange">
            · Last change: {{ lastServingsChange }}
          </template>
        </FieldDescription>
      </Field>
      <div class="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" @click="servings = 4">
          Reset to 4
        </Button>
        <Button variant="outline" size="sm" @click="servings = null">
          Clear
        </Button>
      </div>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Controller</h3>
      <div class="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          @click="zoom.decrement({ large: true })"
        >
          Zoom out
        </Button>
        <Button
          variant="outline"
          size="sm"
          @click="zoom.increment({ large: true })"
        >
          Zoom in
        </Button>
        <Button variant="outline" size="sm" @click="zoom.setValue(100)">
          Actual size
        </Button>
        <Button variant="outline" size="sm" @click="readZoom">Read</Button>
        <Button variant="outline" size="sm" @click="zoom.focus()">
          Focus
        </Button>
      </div>
      <Field>
        <FieldLabel>Zoom</FieldLabel>
        <NumberInput
          data-test="zoom"
          :default-value="100"
          :min="10"
          :max="400"
          :step="10"
          :format="{ style: 'unit', unit: 'percent' }"
          :controller="zoom"
        >
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription v-if="zoomReading" role="status">
          {{ zoomReading }}
        </FieldDescription>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Form</h3>
      <form :id="orderFormId" class="space-y-4" @submit.prevent="submitOrder">
        <Field>
          <FieldLabel>Quantity</FieldLabel>
          <NumberInput
            data-test="order-quantity"
            name="quantity"
            :default-value="2"
            :min="1"
          >
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputControl />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
        </Field>
        <Field>
          <FieldLabel>Tip</FieldLabel>
          <NumberInput
            data-test="order-tip"
            name="tip"
            :default-value="4.5"
            :min="0"
            :step="0.5"
            :format="{ style: 'currency', currency: 'USD' }"
          >
            <NumberInputGroup>
              <NumberInputDecrement />
              <NumberInputControl />
              <NumberInputIncrement />
            </NumberInputGroup>
          </NumberInput>
        </Field>
      </form>
      <Field>
        <FieldLabel>Gift cards</FieldLabel>
        <NumberInput
          name="gift_cards"
          :form="orderFormId"
          :default-value="0"
          :min="0"
        >
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>
          Outside the form, joined to it by its form prop.
        </FieldDescription>
      </Field>
      <div class="flex gap-2">
        <Button
          type="reset"
          variant="outline"
          :form="orderFormId"
          data-test="order-reset"
        >
          Reset
        </Button>
        <Button type="submit" :form="orderFormId" data-test="order-save">
          Save
        </Button>
      </div>
      <p
        v-if="submittedOrder"
        role="status"
        class="text-sm text-muted-foreground"
      >
        {{ submittedOrder }}
      </p>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Custom rendering
      </h3>
      <Field>
        <FieldLabel>Temperature</FieldLabel>
        <NumberInput
          :default-value="-2"
          :min="-20"
          :max="40"
          :format="{ style: 'unit', unit: 'celsius' }"
        >
          <NumberInputGroup>
            <NumberInputDecrement aria-label="Colder" />
            <NumberInputControl />
            <NumberInputIncrement
              v-slot="{ state }"
              aria-label="Warmer"
              class="w-auto min-w-9 px-2 text-xs font-medium"
            >
              <span v-if="state.atBound">Max</span>
              <PlusIcon v-else aria-hidden="true" />
            </NumberInputIncrement>
          </NumberInputGroup>
        </NumberInput>
        <FieldDescription>
          Press End: the increment button reads Max at the bound.
        </FieldDescription>
      </Field>
    </div>
  </div>
</template>

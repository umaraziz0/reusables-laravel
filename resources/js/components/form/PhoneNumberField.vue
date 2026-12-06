<script setup lang="ts">
import type { Country } from '@/lib/countries';
import type { ComponentPublicInstance, HTMLAttributes } from 'vue';

import { Check, ChevronDown } from '@lucide/vue';
import { cn } from 'cn';
import { computed, ref } from 'vue';

import { buttonVariants } from '@/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
} from '@/components/ui/combobox';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  inputGroupButtonVariants,
} from '@/components/ui/input-group';
import { useFieldIds } from '@/composables/useFieldIds';
import { useVirtualRows } from '@/composables/useVirtualRows';
import { COUNTRIES, PRIMARY_COUNTRY_BY_DIAL_CODE } from '@/lib/countries';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

/**
 * The national number, without the dial code.
 */
const model = defineModel<string>();

/**
 * The selected dial code, e.g. `+62`.
 */
const dialCode = defineModel<string>('dialCode');

const props = withDefaults(
  defineProps<{
    name: string;
    label: string;
    /**
     * Submitted name of the dial code. Defaults to `{name}_dial_code`.
     */
    dialCodeName?: string;
    id?: string;
    description?: string;
    error?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    hideLabel?: boolean;
    required?: boolean;
    disabled?: boolean;
    defaultValue?: string;
    defaultDialCode?: string;
    countries?: ReadonlyArray<Country>;
    /**
     * Fixed row height in pixels. Rows are positioned absolutely, so every
     * option must render at this height.
     */
    itemHeight?: number;
    class?: HTMLAttributes['class'];
    groupClass?: HTMLAttributes['class'];
    inputClass?: HTMLAttributes['class'];
    ariaDescribedby?: string;
    ariaInvalid?: boolean | 'true' | 'false';
  }>(),
  {
    defaultDialCode: '+62',
    countries: () => COUNTRIES,
    itemHeight: 32,
    searchPlaceholder: 'Search country or code…',
    emptyText: 'No countries found.',
  },
);

type CountryItem = {
  value: string;
  label: string;
  keywords: Array<string>;
  country: Country;
};

/** Height of the scrolling list, which `max-h-72` sets in the template. */
const LIST_HEIGHT = 288;

// --- Refs --- //

const query = ref('');
const group = ref<ComponentPublicInstance | null>(null);
const trigger = ref<ComponentPublicInstance | null>(null);

/**
 * The country the user picked. Several countries share a dial code, so this
 * keeps the flag the user chose while the dial code still matches.
 */
const pickedCountryCode = ref<string>();

// --- Computed -- //

const inputId = computed(() => props.id ?? props.name);

const submittedDialCodeName = computed(
  () => props.dialCodeName ?? `${props.name}_dial_code`,
);

const countriesByCode = computed(
  () => new Map(props.countries.map((country) => [country.code, country])),
);

/**
 * Without v-model:dial-code, defineModel keeps the selection locally and the
 * field falls back to defaultDialCode.
 */
const selectedDialCode = computed(
  () => dialCode.value ?? props.defaultDialCode,
);

const selectedCountry = computed(() => {
  const picked = pickedCountryCode.value
    ? countriesByCode.value.get(pickedCountryCode.value)
    : undefined;

  if (picked?.dialCode === selectedDialCode.value) {
    return picked;
  }

  const primaryCode = PRIMARY_COUNTRY_BY_DIAL_CODE.get(selectedDialCode.value);

  return (
    (primaryCode ? countriesByCode.value.get(primaryCode) : undefined) ??
    props.countries.find(
      (country) => country.dialCode === selectedDialCode.value,
    )
  );
});

/**
 * Picking a country stores it so the flag stays put, and emits only its dial
 * code.
 */
const selectedCountryCode = computed({
  get: () => selectedCountry.value?.code,
  set: (code) => {
    const country = code ? countriesByCode.value.get(code) : undefined;

    if (!country) {
      return;
    }

    pickedCountryCode.value = country.code;

    dialCode.value = country.dialCode;
  },
});

const triggerLabel = computed(() =>
  selectedCountry.value
    ? `Country code: ${selectedCountry.value.name} ${selectedCountry.value.dialCode}`
    : 'Country code',
);

/**
 * Countries as list data, keyed by ISO code because dial codes are not
 * unique. The keywords let "id", "62" and "+62" all find Indonesia.
 */
const countryItems = computed<Array<CountryItem>>(() =>
  props.countries.map((country) => ({
    value: country.code,
    label: country.name,
    keywords: [country.code, country.dialCode],
    country,
  })),
);

const groupElement = computed(
  () => (group.value?.$el ?? null) as HTMLElement | null,
);

const triggerElement = computed(
  () => (trigger.value?.$el ?? null) as HTMLElement | null,
);

// --- Hooks --- //

const { scroller, visibleRows, onScroll, reveal, reset } = useVirtualRows({
  rowHeight: () => props.itemHeight,
  viewportHeight: LIST_HEIGHT,
});

const { descriptionId, errorId, describedBy } = useFieldIds({
  id: inputId,
  description: () => props.description,
  error: () => props.error,
  ariaDescribedby: () => props.ariaDescribedby,
});

// --- Methods --- //

function revealRow(_value: unknown, { index }: { index: number }): void {
  reveal(index);
}

function onOpenChange(open: boolean): void {
  if (open) {
    query.value = '';

    reset();
  }
}

function onOpenChangeComplete(open: boolean): void {
  if (!open) {
    triggerElement.value?.focus();
  }
}
</script>

<template>
  <Field
    :class="props.class"
    :data-invalid="error ? true : undefined"
    :data-disabled="disabled ? true : undefined"
  >
    <FieldLabel :for="inputId" :class="cn('gap-1', hideLabel && 'sr-only')">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-destructive">
        *
      </span>
    </FieldLabel>

    <Combobox
      v-model="selectedCountryCode"
      v-model:query="query"
      auto-highlight="always"
      :items="countryItems"
      :disabled="disabled"
      @open-change="onOpenChange"
      @open-change-complete="onOpenChangeComplete"
      @highlight="revealRow"
    >
      <InputGroup
        ref="group"
        :class="cn('w-full', groupClass)"
        :data-disabled="disabled || undefined"
      >
        <InputGroupAddon align="inline-start">
          <ComboboxTrigger
            ref="trigger"
            :aria-label="triggerLabel"
            :aria-describedby="describedBy"
            :aria-invalid="error ? 'true' : ariaInvalid"
            :class="
              cn(
                buttonVariants({ variant: 'ghost' }),
                inputGroupButtonVariants({ size: 'xs' }),
                'cursor-pointer text-foreground',
              )
            "
          >
            <span v-if="selectedCountry" aria-hidden="true">
              {{ selectedCountry.flag }}
            </span>
            <span class="tabular-nums">{{ selectedDialCode }}</span>
            <ChevronDown class="opacity-50" aria-hidden="true" />
          </ComboboxTrigger>
        </InputGroupAddon>

        <InputGroupInput
          :id="inputId"
          v-model="model"
          :name="name"
          type="tel"
          inputmode="tel"
          autocomplete="tel-national"
          :class="inputClass"
          :aria-describedby="describedBy"
          :aria-invalid="error ? 'true' : ariaInvalid"
          :required="required"
          :disabled="disabled"
          :default-value="defaultValue"
          v-bind="$attrs"
        />
      </InputGroup>

      <ComboboxContent :anchor="groupElement" align="start">
        <ComboboxInput
          autofocus
          :placeholder="searchPlaceholder"
          :aria-label="`${label} country code`"
        />

        <ComboboxEmpty>{{ emptyText }}</ComboboxEmpty>

        <div
          ref="scroller"
          class="max-h-72 overflow-y-auto p-1"
          @scroll="onScroll"
        >
          <ComboboxList
            v-slot="{ state }"
            class="max-h-none overflow-visible p-0"
          >
            <div
              class="relative"
              :style="{ height: `${state.items.length * itemHeight}px` }"
            >
              <ComboboxItem
                v-for="{ item, index } in visibleRows(
                  state.items as Array<CountryItem>,
                )"
                :key="item.value"
                :value="item.value"
                :label="item.label"
                :index="index"
                class="absolute inset-x-0"
                :style="{
                  top: `${index * itemHeight}px`,
                  height: `${itemHeight}px`,
                }"
              >
                <span aria-hidden="true">{{ item.country.flag }}</span>
                <span class="flex-1 truncate">{{ item.country.name }}</span>
                <span class="text-muted-foreground tabular-nums">
                  {{ item.country.dialCode }}
                </span>
                <ComboboxItemIndicator>
                  <Check />
                </ComboboxItemIndicator>
              </ComboboxItem>
            </div>
          </ComboboxList>
        </div>
      </ComboboxContent>
    </Combobox>

    <input
      type="hidden"
      :name="submittedDialCodeName"
      :value="selectedDialCode"
      :disabled="disabled"
      :form="$attrs.form as string | undefined"
    />

    <FieldFeedback
      :description="description"
      :description-id="descriptionId"
      :error="error"
      :error-id="errorId"
    />
  </Field>
</template>

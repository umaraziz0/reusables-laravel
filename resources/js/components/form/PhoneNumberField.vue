<script setup lang="ts">
import type { Country } from '@/lib/countries';
import type { ComponentPublicInstance, HTMLAttributes } from 'vue';

import { Check, ChevronDown } from '@lucide/vue';
import { unrefElement } from '@vueuse/core';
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
import { Input, InputGroup, InputGroupAddon } from '@/components/ui/input';
import { useFieldIds } from '@/composables/useFieldIds';
import { COUNTRIES, PRIMARY_COUNTRY_BY_DIAL_CODE } from '@/lib/countries';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

// The national number, without the dial code.
const model = defineModel<string>();

// The selected dial code, e.g. `+62`.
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
    class?: HTMLAttributes['class'];
    groupClass?: HTMLAttributes['class'];
    inputClass?: HTMLAttributes['class'];
    ariaDescribedby?: string;
    ariaInvalid?: boolean | 'true' | 'false';
  }>(),
  {
    defaultDialCode: '+62',
    countries: () => COUNTRIES,
    searchPlaceholder: 'Search country or code…',
    emptyText: 'No countries found.',
  },
);

type CountryItem = {
  value: string;
  label: string;
  keywords: Array<string>;
};

// --- Refs --- //

const query = ref('');
const group = ref<ComponentPublicInstance | null>(null);
const trigger = ref<ComponentPublicInstance | null>(null);

// The country the user picked. Several countries share a dial code, so this
// keeps the flag the user chose while the dial code still matches.
const pickedCountryCode = ref<string>();

// --- Computed -- //

const inputId = computed(() => props.id ?? props.name);

const submittedDialCodeName = computed(
  () => props.dialCodeName ?? `${props.name}_dial_code`,
);

const countriesByCode = computed(
  () => new Map(props.countries.map((country) => [country.code, country])),
);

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

// Countries as list data, keyed by ISO code because dial codes are not unique.
// The keywords let "id", "62" and "+62" all find Indonesia.
const countryItems = computed<Array<CountryItem>>(() =>
  props.countries.map((country) => ({
    value: country.code,
    label: country.name,
    keywords: [country.code, country.dialCode],
  })),
);

const countryOf = (item: { value: string | number }): Country => {
  return countriesByCode.value.get(String(item.value)) as Country;
};

const triggerElement = computed(() => unrefElement(trigger));

const groupElement = computed(() => unrefElement(group));

// --- Hooks --- //

const { describedBy } = useFieldIds({
  id: inputId,
  description: () => props.description,
  error: () => props.error,
  ariaDescribedby: () => props.ariaDescribedby,
});
</script>

<template>
  <Field
    :class="props.class"
    :invalid="error ? true : undefined"
    :disabled="disabled"
  >
    <FieldLabel :class="cn('gap-1', hideLabel && 'sr-only')">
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
      @open-change="(open: boolean) => open && (query = '')"
      @open-change-complete="
        (open: boolean) => !open && triggerElement?.focus()
      "
    >
      <InputGroup ref="group" :class="cn('w-full', groupClass)">
        <InputGroupAddon align="inline-start">
          <ComboboxTrigger
            ref="trigger"
            :aria-label="triggerLabel"
            :aria-describedby="describedBy"
            :aria-invalid="error ? 'true' : ariaInvalid"
            :class="
              cn(
                buttonVariants({ variant: 'ghost', size: 'xs' }),
                'cursor-pointer text-sm text-foreground',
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

        <Input
          :id="inputId"
          v-model="model"
          :name="name"
          type="tel"
          inputmode="tel"
          autocomplete="tel-national"
          :class="inputClass"
          :aria-describedby="ariaDescribedby"
          :aria-invalid="ariaInvalid"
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

        <ComboboxList v-slot="{ state }">
          <ComboboxItem
            v-for="item in state.items as Array<CountryItem>"
            :key="item.value"
            :value="item.value"
            :label="item.label"
          >
            <span aria-hidden="true">{{ countryOf(item).flag }}</span>
            <span class="flex-1 truncate">{{ item.label }}</span>
            <span class="text-muted-foreground tabular-nums">
              {{ countryOf(item).dialCode }}
            </span>
            <ComboboxItemIndicator>
              <Check />
            </ComboboxItemIndicator>
          </ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>

    <input
      type="hidden"
      :name="submittedDialCodeName"
      :value="selectedDialCode"
      :disabled="disabled"
      :form="$attrs.form as string | undefined"
    />

    <FieldFeedback :id="inputId" :description="description" :error="error" />
  </Field>
</template>

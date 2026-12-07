<script setup lang="ts">
import type { SelectFieldOption } from './SelectField.vue';
import type { HTMLAttributes } from 'vue';

import { ChevronsUpDown } from '@lucide/vue';
import { cn } from 'cn';
import { computed } from 'vue';

import {
  Combobox,
  ComboboxTrigger,
  ComboboxValue,
} from '@/components/ui/combobox';
import { Field } from '@/components/ui/field';
import { useComboboxPopup } from '@/composables/useComboboxPopup';
import { useFieldIds } from '@/composables/useFieldIds';

import ComboboxSearchPopup from './ComboboxSearchPopup.vue';
import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number>();

const props = withDefaults(
  defineProps<{
    name: string;
    label: string;
    options: Array<SelectFieldOption>;
    id?: string;
    description?: string;
    error?: string;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    required?: boolean;
    hideLabel?: boolean;
    disabled?: boolean;
    defaultValue?: string | number;
    /**
     * Fixed row height in pixels. Rows are positioned absolutely, so every
     * option must render at this height.
     */
    itemHeight?: number;
    class?: HTMLAttributes['class'];
    triggerClass?: HTMLAttributes['class'];
    ariaDescribedby?: string;
    ariaInvalid?: boolean | 'true' | 'false';
  }>(),
  {
    itemHeight: 32,
    searchPlaceholder: 'Search…',
    emptyText: 'No results found.',
  },
);

// --- Computed -- //

const triggerId = computed(() => props.id ?? props.name);

// --- Hooks --- //

const { query, trigger, triggerElement, rows, listeners } = useComboboxPopup({
  itemHeight: () => props.itemHeight,
});

const { describedBy } = useFieldIds({
  id: triggerId,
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
    <!-- ui-sdk points a FieldLabel at the combobox's hidden form input, so the trigger keeps a plain label. -->
    <label
      :for="triggerId"
      :class="
        cn(
          'flex w-fit items-center gap-1 text-sm leading-snug font-medium select-none',
          disabled && 'cursor-not-allowed opacity-50',
          hideLabel && 'sr-only',
        )
      "
    >
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-destructive">
        *
      </span>
    </label>

    <Combobox
      v-model="model"
      v-model:query="query"
      auto-highlight="always"
      :items="options"
      :item-to-value="String"
      :name="name"
      :required="required"
      :disabled="disabled"
      :default-value="defaultValue"
      v-on="listeners"
    >
      <ComboboxTrigger
        :id="triggerId"
        ref="trigger"
        :aria-describedby="describedBy"
        :aria-invalid="error ? 'true' : ariaInvalid"
        :class="
          cn(
            'flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:ring-destructive/40',
            triggerClass,
          )
        "
        v-bind="$attrs"
      >
        <ComboboxValue v-slot="{ state }">
          <span
            :class="cn('truncate', !state.label && 'text-muted-foreground')"
            >{{ state.label || placeholder }}</span
          >
        </ComboboxValue>
        <ChevronsUpDown class="size-4 shrink-0 opacity-50" aria-hidden="true" />
      </ComboboxTrigger>

      <ComboboxSearchPopup
        v-slot="{ item }"
        :anchor="triggerElement"
        :rows="rows"
        :item-height="itemHeight"
        :search-label="label"
        :search-placeholder="searchPlaceholder"
        :search-describedby="describedBy"
        :empty-text="emptyText"
      >
        <span class="truncate">{{ item.label }}</span>
      </ComboboxSearchPopup>
    </Combobox>

    <FieldFeedback :id="triggerId" :description="description" :error="error" />
  </Field>
</template>

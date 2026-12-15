<script setup lang="ts">
import type { SelectFieldOption } from './SelectField.vue';
import type { ComponentPublicInstance, HTMLAttributes } from 'vue';

import { ChevronsUpDown } from '@lucide/vue';
import { unrefElement } from '@vueuse/core';
import { cn } from 'cn';
import { computed, ref } from 'vue';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from '@/components/ui/combobox';
import { Field } from '@/components/ui/field';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFieldIds } from '@/composables/useFieldIds';

import FieldFeedback from './FieldFeedback.vue';
import SearchSelectOptions from './SearchSelectOptions.vue';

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

const query = ref('');
const trigger = ref<ComponentPublicInstance | null>(null);
const scrollArea = ref<InstanceType<typeof ScrollArea> | null>(null);
const optionRows = ref<InstanceType<typeof SearchSelectOptions> | null>(null);

const triggerId = computed(() => props.id ?? props.name);

const triggerElement = computed(() => unrefElement(trigger));

const scroller = computed(() => scrollArea.value?.viewportElement ?? null);

// --- Hooks --- //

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
      @open-change="(open: boolean) => open && (query = '')"
      @open-change-complete="
        (open: boolean) => !open && triggerElement?.focus()
      "
      @highlight="
        (_value: unknown, { index }: { index: number }) =>
          optionRows?.scrollToIndex(index)
      "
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

      <ComboboxContent :anchor="triggerElement" align="start">
        <ComboboxInput
          autofocus
          :placeholder="searchPlaceholder"
          :aria-label="label"
          :aria-describedby="describedBy"
        />

        <ComboboxEmpty>{{ emptyText }}</ComboboxEmpty>

        <!-- The search input keeps focus and moves the highlight, so the list is no tab stop. -->
        <ScrollArea
          ref="scrollArea"
          class="max-h-72"
          content-class="p-1"
          tabindex="-1"
        >
          <ComboboxList
            v-slot="{ state }"
            class="max-h-none overflow-visible p-0"
          >
            <SearchSelectOptions
              ref="optionRows"
              :options="state.items as Array<SelectFieldOption>"
              :scroller="scroller"
              :item-height="itemHeight"
            />
          </ComboboxList>
        </ScrollArea>
      </ComboboxContent>
    </Combobox>

    <FieldFeedback :id="triggerId" :description="description" :error="error" />
  </Field>
</template>

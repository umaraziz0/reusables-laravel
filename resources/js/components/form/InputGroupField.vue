<script setup lang="ts">
import type { HTMLAttributes, InputTypeHTMLAttribute } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
import { Input, InputGroup } from '@/components/ui/input';

import FieldFeedback from './FieldFeedback.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number>();

const props = defineProps<{
  name: string;
  label: string;
  id?: string;
  description?: string;
  error?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: string | number;
  class?: HTMLAttributes['class'];
  /** Styles the group itself. Set widths on `class`: Field forces its children to full width. */
  groupClass?: HTMLAttributes['class'];
  inputClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
  type?: InputTypeHTMLAttribute;
}>();

// --- Computed -- //

const inputId = computed(() => props.id ?? props.name);

// --- Constants --- //

const ADDON_CLASS =
  "flex cursor-text items-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-disabled/input-group:opacity-50 [&>button]:cursor-pointer [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4";

const ADDON_ALIGN_CLASS = {
  'inline-start': 'order-first pl-3 has-[>button]:pl-1.5',
  'inline-end': 'order-last pr-3 has-[>button]:pr-1.5',
  'block-start': 'order-first w-full px-3 pt-2.5',
  'block-end': 'order-last w-full px-3 pb-2.5',
} as const;

type AddonAlign = keyof typeof ADDON_ALIGN_CLASS;

const ADDON_SLOTS: Array<{
  slot: 'start' | 'end' | 'block-start' | 'block-end';
  align: AddonAlign;
}> = [
  { slot: 'block-start', align: 'block-start' },
  { slot: 'start', align: 'inline-start' },
  { slot: 'end', align: 'inline-end' },
  { slot: 'block-end', align: 'block-end' },
];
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

    <InputGroup :class="groupClass">
      <Input
        :id="inputId"
        v-model="model"
        :name="name"
        :class="inputClass"
        :aria-describedby="ariaDescribedby"
        :aria-invalid="ariaInvalid"
        :required="required"
        :disabled="disabled"
        :type="type"
        :default-value="defaultValue"
        v-bind="$attrs"
      />

      <template v-for="addon in ADDON_SLOTS" :key="addon.slot">
        <span
          v-if="$slots[addon.slot]"
          :data-align="addon.align"
          :class="cn(ADDON_CLASS, ADDON_ALIGN_CLASS[addon.align])"
        >
          <slot :name="addon.slot" />
        </span>
      </template>
    </InputGroup>

    <FieldFeedback :id="inputId" :description="description" :error="error" />
  </Field>
</template>

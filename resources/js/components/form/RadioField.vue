<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { cn } from 'cn';
import { computed } from 'vue';

import { FieldLegend, FieldSet } from '@/components/ui/field';
import { Radio, RadioGroup, RadioIndicator } from '@/components/ui/radio';
import { useFieldIds } from '@/composables/useFieldIds';

import FieldFeedback from './FieldFeedback.vue';

// --- Types --- //

export interface RadioFieldOption {
  value: string | number;
  label: string;
  description?: string;
  disabled?: boolean;
}

// --- Props --- //

defineOptions({ inheritAttrs: false });

const model = defineModel<string | number>();

const props = defineProps<{
  name: string;
  /** Rendered as the fieldset legend. */
  label: string;
  /**
   * Rendered as radios unless the default slot supplies its own. With no
   * option chosen the form submits an empty string, which Laravel reads as null.
   */
  options?: Array<RadioFieldOption>;
  /** Defaults to the name. Each option's radio gets `${id}-${value}`. */
  id?: string;
  description?: string;
  error?: string;
  hideLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: string | number;
  /** Lays the options out and sets the arrow keys that move between them. */
  orientation?: 'vertical' | 'horizontal';
  class?: HTMLAttributes['class'];
  /** Styles the radio group itself. Layout classes for the whole field belong on `class`. */
  groupClass?: HTMLAttributes['class'];
  ariaDescribedby?: string;
  ariaInvalid?: boolean | 'true' | 'false';
}>();

// --- Computed -- //

const groupId = computed(() => props.id ?? props.name);

const isHorizontal = computed(() => props.orientation === 'horizontal');

// --- Hooks --- //

const { describedBy } = useFieldIds({
  id: groupId,
  description: () => props.description,
  error: () => props.error,
  ariaDescribedby: () => props.ariaDescribedby,
});

// --- Methods --- //

function optionId(option: RadioFieldOption): string {
  return `${groupId.value}-${option.value}`;
}

function optionDescriptionId(option: RadioFieldOption): string | undefined {
  return option.description ? `${optionId(option)}-description` : undefined;
}
</script>

<template>
  <FieldSet
    :class="cn('gap-3', props.class)"
    :data-invalid="error ? '' : undefined"
    :disabled="disabled"
  >
    <FieldLegend
      variant="label"
      :class="
        cn('flex gap-1', error && 'text-destructive', hideLabel && 'sr-only')
      "
    >
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-destructive">
        *
      </span>
    </FieldLegend>

    <RadioGroup
      :id="groupId"
      v-model="model"
      :name="name"
      :default-value="defaultValue"
      :required="required"
      :disabled="disabled"
      :aria-orientation="orientation"
      :class="cn(isHorizontal && 'flex flex-wrap gap-x-6', groupClass)"
      :aria-describedby="describedBy"
      :aria-invalid="error ? 'true' : ariaInvalid"
      v-bind="$attrs"
    >
      <slot>
        <div
          v-for="option in options"
          :key="option.value"
          :data-disabled="disabled || option.disabled ? true : undefined"
          :class="
            cn(
              'flex items-start gap-3 data-disabled:opacity-50',
              isHorizontal && 'w-auto',
            )
          "
        >
          <Radio
            :id="optionId(option)"
            :value="option.value"
            :disabled="option.disabled"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="optionDescriptionId(option)"
            class="mt-px"
          >
            <RadioIndicator />
          </Radio>

          <div class="flex flex-1 flex-col gap-1.5 leading-snug">
            <label
              :for="optionId(option)"
              class="w-fit text-sm leading-snug select-none"
            >
              {{ option.label }}
            </label>
            <p
              v-if="option.description"
              :id="optionDescriptionId(option)"
              class="text-sm text-muted-foreground"
            >
              {{ option.description }}
            </p>
          </div>
        </div>
      </slot>
    </RadioGroup>

    <FieldFeedback :id="groupId" :description="description" :error="error" />
  </FieldSet>
</template>

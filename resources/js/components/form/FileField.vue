<script setup lang="ts">
import type { FileRejection } from '@ui-sdk/vue/file-input';
import type { HTMLAttributes } from 'vue';

import { PaperclipIcon } from '@lucide/vue';
import { cn } from 'cn';
import { computed } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
import { FileInput, FileInputTrigger } from '@/components/ui/file-input';
import { useFileFieldValue } from '@/composables/useFileFieldValue';

import FieldFeedback from './FieldFeedback.vue';
import FileFieldItem from './FileFieldItem.vue';

// --- Props --- //

defineOptions({ inheritAttrs: false });

const model = defineModel<File | null>({ default: null });

const props = withDefaults(
  defineProps<{
    name: string;
    label: string;
    id?: string;
    description?: string;
    /** A server error. Without one, the field explains why a picked file was rejected. */
    error?: string;
    hideLabel?: boolean;
    required?: boolean;
    disabled?: boolean;
    /** MIME types, wildcards and extensions, like `['image/*', '.pdf']`. */
    accept?: string | Array<string>;
    /** The largest file accepted, in bytes. */
    maxSize?: number;
    /** The smallest file accepted, in bytes. */
    minSize?: number;
    buttonLabel?: string;
    /** Shown beside the button while no file is chosen. */
    placeholder?: string;
    /** The id of the form the field belongs to, when it isn't inside it. */
    form?: string;
    class?: HTMLAttributes['class'];
    /** Styles the row that holds the button and the file. */
    inputClass?: HTMLAttributes['class'];
    ariaDescribedby?: string;
    ariaInvalid?: boolean | 'true' | 'false';
  }>(),
  { buttonLabel: 'Choose file', placeholder: 'No file chosen' },
);

const emit = defineEmits<{
  reject: [rejections: ReadonlyArray<FileRejection>];
}>();

// --- Computed -- //

const inputId = computed(() => props.id ?? props.name);

const { files, feedbackError, onValueChange, onReject } = useFileFieldValue({
  model,
  error: () => props.error,
  maxSize: () => props.maxSize,
  minSize: () => props.minSize,
});

// --- Methods --- //

const handleReject = (rejections: ReadonlyArray<FileRejection>): void => {
  onReject(rejections);

  emit('reject', rejections);
};
</script>

<template>
  <Field
    :class="props.class"
    :invalid="feedbackError ? true : undefined"
    :disabled="disabled"
  >
    <FieldLabel :class="cn('gap-1', hideLabel && 'sr-only')">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-destructive">
        *
      </span>
    </FieldLabel>

    <FileInput
      v-slot="{ state }"
      :value="files"
      :name="name"
      :accept="accept"
      :max-size="maxSize"
      :min-size="minSize"
      :required="required"
      :disabled="disabled"
      :form="form"
      :class="cn('flex-row items-center', inputClass)"
      @value-change="onValueChange"
      @reject="handleReject"
    >
      <FileInputTrigger
        :id="inputId"
        :aria-describedby="ariaDescribedby"
        :aria-invalid="ariaInvalid"
        v-bind="$attrs"
      >
        <PaperclipIcon aria-hidden="true" />
        {{ buttonLabel }}
      </FileInputTrigger>

      <span
        v-if="!state.value.length"
        class="min-w-0 truncate text-sm text-muted-foreground"
      >
        {{ placeholder }}
      </span>

      <FileFieldItem :aria-label="`${label} file`" class="min-w-0 flex-1" />
    </FileInput>

    <FieldFeedback
      :id="inputId"
      :description="description"
      :error="feedbackError"
    />
  </Field>
</template>

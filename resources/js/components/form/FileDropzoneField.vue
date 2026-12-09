<script setup lang="ts">
import type {
  FileInputDropzoneState,
  FileRejection,
} from '@ui-sdk/vue/file-input';
import type { HTMLAttributes, VNode } from 'vue';

import { UploadIcon } from '@lucide/vue';
import { cn } from 'cn';
import { computed } from 'vue';

import { Field, FieldLabel } from '@/components/ui/field';
import {
  FileInput,
  FileInputDropzone,
  FileInputTrigger,
} from '@/components/ui/file-input';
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
    /** A server error. Without one, the field explains why a file was rejected. */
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
    /** The zone's main line. */
    title?: string;
    /** The zone's secondary line, like the accepted types and size. */
    hint?: string;
    buttonLabel?: string;
    /** The id of the form the field belongs to, when it isn't inside it. */
    form?: string;
    class?: HTMLAttributes['class'];
    /** Styles the drop zone. */
    inputClass?: HTMLAttributes['class'];
    ariaDescribedby?: string;
    ariaInvalid?: boolean | 'true' | 'false';
  }>(),
  {
    title: 'Drag and drop a file here',
    hint: 'Or paste it from your clipboard.',
    buttonLabel: 'Browse files',
  },
);

const emit = defineEmits<{
  reject: [rejections: ReadonlyArray<FileRejection>];
}>();

defineSlots<{
  /** Replaces the zone's icon and text. The browse button stays. */
  default?: (props: { state: FileInputDropzoneState }) => Array<VNode>;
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
      :value="files"
      :name="name"
      :accept="accept"
      :max-size="maxSize"
      :min-size="minSize"
      :required="required"
      :disabled="disabled"
      :form="form"
      @value-change="onValueChange"
      @reject="handleReject"
    >
      <FileInputDropzone v-slot="{ state }" :class="inputClass">
        <slot :state="state">
          <UploadIcon aria-hidden="true" />
          <p class="font-medium">{{ title }}</p>
          <p class="text-muted-foreground">{{ hint }}</p>
        </slot>

        <FileInputTrigger
          :id="inputId"
          :aria-describedby="ariaDescribedby"
          :aria-invalid="ariaInvalid"
          size="sm"
          class="mt-2"
          v-bind="$attrs"
        >
          {{ buttonLabel }}
        </FileInputTrigger>
      </FileInputDropzone>

      <FileFieldItem :aria-label="`${label} file`" />
    </FileInput>

    <FieldFeedback
      :id="inputId"
      :description="description"
      :error="feedbackError"
    />
  </Field>
</template>

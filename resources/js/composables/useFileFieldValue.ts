import type { FileRejection } from '@ui-sdk/vue/file-input';
import type { ComputedRef, MaybeRefOrGetter, Ref } from 'vue';

import { computed, ref, toValue, watch } from 'vue';

import { formatFileSize } from '@/components/ui/file-input';

export type UseFileFieldValueOptions = {
  /** The field's single file, bound with `defineModel`. */
  model: Ref<File | null | undefined>;
  /** A server error, which takes priority over a rejection message. */
  error: MaybeRefOrGetter<string | undefined>;
  maxSize: MaybeRefOrGetter<number | undefined>;
  minSize: MaybeRefOrGetter<number | undefined>;
};

export type UseFileFieldValueReturn = {
  /** The model as the file input's `File[]` value. */
  files: ComputedRef<Array<File>>;
  /** The server error, or else why the last file was rejected. */
  feedbackError: ComputedRef<string | undefined>;
  onValueChange: (value: ReadonlyArray<File>) => void;
  onReject: (rejections: ReadonlyArray<FileRejection>) => void;
};

/**
 * Maps a single-file field's model to and from the file input's `File[]`
 * value, and turns the reasons a file was rejected into a message. The message
 * clears once a file is accepted or removed, or the server error changes, so a
 * rejection hidden behind a server error doesn't resurface later.
 */
export const useFileFieldValue = (
  options: UseFileFieldValueOptions,
): UseFileFieldValueReturn => {
  const rejectionMessage = ref<string>();

  const messageFor = (reasons: ReadonlyArray<string>): string => {
    const maxSize = toValue(options.maxSize);
    const minSize = toValue(options.minSize);

    if (reasons.includes('file-type')) {
      return "This file type isn't accepted.";
    }

    if (reasons.includes('file-too-large') && maxSize !== undefined) {
      return `The file must be ${formatFileSize(maxSize)} or smaller.`;
    }

    if (reasons.includes('file-too-small') && minSize !== undefined) {
      return `The file must be at least ${formatFileSize(minSize)}.`;
    }

    return "This file can't be used.";
  };

  watch(
    () => toValue(options.error),
    () => {
      rejectionMessage.value = undefined;
    },
  );

  const files = computed(() =>
    options.model.value ? [options.model.value] : [],
  );

  const feedbackError = computed(
    () => toValue(options.error) || rejectionMessage.value,
  );

  const onValueChange = (value: ReadonlyArray<File>): void => {
    rejectionMessage.value = undefined;

    options.model.value = value[0] ?? null;
  };

  const onReject = (rejections: ReadonlyArray<FileRejection>): void => {
    const [rejection] = rejections;

    if (rejection) {
      rejectionMessage.value = messageFor(rejection.reasons);
    }
  };

  return { files, feedbackError, onValueChange, onReject };
};

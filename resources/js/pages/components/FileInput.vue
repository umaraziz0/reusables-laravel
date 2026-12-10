<script setup lang="ts">
import type { FileRejection } from '@ui-sdk/vue/file-input';

import { Head } from '@inertiajs/vue3';
import { FileIcon, UploadIcon } from '@lucide/vue';
import { ref, shallowRef } from 'vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from '@/components/ui/file-input';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { fileInput } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'File Input',
          href: fileInput().url,
        },
      ],
    },
  ],
});

// --- State --- //

const attachments = shallowRef<Array<File>>([]);

const rejected = shallowRef<ReadonlyArray<FileRejection>>([]);

const submittedMessage = ref('');

// --- Methods --- //

const submitDocuments = (event: Event): void => {
  const data = new FormData(event.currentTarget as HTMLFormElement);

  const files = data.getAll('documents').filter(
    // An empty file input still submits one nameless file.
    (entry): entry is File => typeof entry !== 'string' && entry.name !== '',
  );

  submittedMessage.value = `Submitted ${files.length} file(s): ${files.map((file) => file.name).join(', ') || 'none'}.`;
};
</script>

<template>
  <Head title="File Input" />

  <Heading
    title="File Input"
    description="Choose, drop or paste files, check them against rules, and submit them with a form"
  />

  <div class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Upload button</h3>
      <FileInput v-slot="{ state }" name="resume" class="flex-row items-center">
        <FileInputTrigger>
          <UploadIcon aria-hidden="true" />
          Upload resume
        </FileInputTrigger>
        <span class="min-w-0 truncate text-sm text-muted-foreground">
          {{ state.value[0]?.name ?? 'No file chosen' }}
        </span>
      </FileInput>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Drop zone with a list
      </h3>
      <FileInput v-model:value="attachments" multiple name="attachments">
        <FileInputDropzone>
          <UploadIcon aria-hidden="true" />
          <p class="font-medium">Drag and drop files here</p>
          <p class="text-muted-foreground">
            Or paste them from your clipboard.
          </p>
          <FileInputTrigger size="sm" class="mt-2"
            >Browse files</FileInputTrigger
          >
        </FileInputDropzone>
        <FileInputList aria-label="Attachments">
          <FileInputItem v-slot="{ state }">
            <FileIcon aria-hidden="true" />
            <span class="min-w-0 truncate">{{ state.file.name }}</span>
            <span class="shrink-0 text-xs text-muted-foreground">
              {{ formatFileSize(state.file.size) }}
            </span>
            <FileInputItemRemove />
          </FileInputItem>
        </FileInputList>
      </FileInput>
      <p class="text-sm text-muted-foreground">
        {{ attachments.length }} file(s) attached.
      </p>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Accepted types and limits
      </h3>
      <Field>
        <FieldLabel>Photos</FieldLabel>
        <FileInput
          multiple
          name="photos"
          accept="image/*"
          :max-files="3"
          :max-size="1_000_000"
          @value-change="rejected = []"
          @reject="(next: ReadonlyArray<FileRejection>) => (rejected = next)"
        >
          <FileInputTrigger>Choose photos</FileInputTrigger>
          <FileInputList aria-label="Photos">
            <FileInputItem v-slot="{ state }">
              <span class="min-w-0 truncate">{{ state.file.name }}</span>
              <FileInputItemRemove />
            </FileInputItem>
          </FileInputList>
        </FileInput>
        <FieldDescription>Up to 3 images, 1 MB each.</FieldDescription>
        <ul
          v-if="rejected.length"
          class="space-y-1 text-sm text-destructive"
          aria-label="Rejected files"
        >
          <li v-for="rejection in rejected" :key="rejection.file.name">
            {{ rejection.file.name }}: {{ rejection.reasons.join(', ') }}
          </li>
        </ul>
      </Field>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Submitted with a form
      </h3>
      <form
        class="space-y-3"
        enctype="multipart/form-data"
        @submit.prevent="submitDocuments"
      >
        <Field>
          <FieldLabel>Documents</FieldLabel>
          <FileInput multiple name="documents">
            <FileInputTrigger>Choose documents</FileInputTrigger>
            <FileInputList aria-label="Documents">
              <FileInputItem v-slot="{ state }">
                <span class="min-w-0 truncate">{{ state.file.name }}</span>
                <FileInputItemRemove />
              </FileInputItem>
            </FileInputList>
          </FileInput>
        </Field>
        <Button type="submit">Submit</Button>
        <p
          v-if="submittedMessage"
          class="text-sm text-muted-foreground"
          role="status"
        >
          {{ submittedMessage }}
        </p>
      </form>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>
      <FileInput disabled name="disabled_upload">
        <FileInputDropzone>
          <UploadIcon aria-hidden="true" />
          <p class="font-medium">Uploads are paused</p>
          <FileInputTrigger size="sm" class="mt-2"
            >Browse files</FileInputTrigger
          >
        </FileInputDropzone>
      </FileInput>
    </div>
  </div>
</template>

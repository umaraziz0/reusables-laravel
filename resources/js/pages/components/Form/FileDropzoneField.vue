<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { ImageIcon } from '@lucide/vue';
import { shallowRef } from 'vue';

import {
  formFileDropzoneField,
  formInputField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import FileDropzoneField from '@/components/form/FileDropzoneField.vue';
import Heading from '@/components/Heading.vue';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';

// --- Props --- //

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Form',
          href: formInputField(),
        },
        {
          title: 'File Dropzone Field',
          href: formFileDropzoneField(),
        },
      ],
    },
  ],
});

// --- State --- //

const attachment = shallowRef<File | null>(null);

const cover = shallowRef<File | null>(null);
</script>

<template>
  <Head title="File Dropzone Field" />

  <Heading
    title="File Dropzone Field"
    description="A labelled drop zone that takes a single file by drag and drop, paste or the browse button"
  />

  <div class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default</h3>

      <FileDropzoneField
        v-model="attachment"
        label="Attachment"
        name="attachment"
        :description="`Current value: ${attachment?.name ?? 'none'}`"
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">
        Accepted types with custom content
      </h3>

      <FileDropzoneField
        v-model="cover"
        label="Cover image"
        name="cover_image"
        accept="image/*"
        :max-size="5_000_000"
        description="Drag a PDF over the zone to see it flag the wrong type."
      >
        <template #default="{ state }">
          <ImageIcon aria-hidden="true" />
          <p class="font-medium">
            {{
              state.dragReject
                ? 'Images only'
                : state.dragAccept
                  ? 'Release to add'
                  : 'Drop a cover image here'
            }}
          </p>
          <p class="text-muted-foreground">PNG, JPG or WebP up to 5 MB.</p>
        </template>
      </FileDropzoneField>
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Server error</h3>

      <FileDropzoneField
        label="Invoice"
        name="invoice"
        accept=".pdf"
        hint="PDF only."
        error="The invoice failed to upload."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>

      <FileDropzoneField
        label="Statement"
        name="statement"
        disabled
        hint="Uploads are closed for this period."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Required</h3>

      <FileDropzoneField
        label="Identity document"
        name="identity_document"
        required
      />
    </div>
  </div>
</template>

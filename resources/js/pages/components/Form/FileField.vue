<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { shallowRef } from 'vue';

import {
  formFileField,
  formInputField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import FileField from '@/components/form/FileField.vue';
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
          title: 'File Field',
          href: formFileField(),
        },
      ],
    },
  ],
});

// --- State --- //

const resume = shallowRef<File | null>(null);

const document = shallowRef<File | null>(null);

const contract = shallowRef<File | null>(
  new File(['%PDF-1.7'], 'signed-contract.pdf', { type: 'application/pdf' }),
);
</script>

<template>
  <Head title="File Field" />

  <Heading
    title="File Field"
    description="A labelled button that picks a single file, shows its name and size, and clears it"
  />

  <div
    class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start 2xl:grid-cols-3"
  >
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default</h3>

      <FileField
        v-model="resume"
        label="Resume"
        name="resume"
        :description="`Current value: ${resume?.name ?? 'none'}`"
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Accepted types</h3>

      <FileField
        v-model="document"
        label="Proof of address"
        name="proof_of_address"
        :accept="['image/*', '.pdf']"
        :max-size="2_000_000"
        button-label="Choose a scan"
        description="An image or PDF up to 2 MB. Pick anything else to see why it's rejected."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Server error</h3>

      <FileField
        label="Avatar"
        name="avatar"
        accept="image/*"
        error="The avatar failed to upload."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>

      <FileField
        v-model="contract"
        label="Contract"
        name="contract"
        disabled
        description="Signed contracts can't be replaced."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Required</h3>

      <FileField label="Passport photo" name="passport_photo" required />
    </div>
  </div>
</template>

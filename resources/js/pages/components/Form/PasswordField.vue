<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { ref } from 'vue';

import {
  formInputField,
  formPasswordField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
// --- Components --- //
import PasswordField from '@/components/form/PasswordField.vue';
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
          title: 'Password Field',
          href: formPasswordField(),
        },
      ],
    },
  ],
});

const value = ref('');
</script>

<template>
  <Head title="Password Field" />

  <Heading
    title="Password Field"
    description="A labelled password input with a show and hide toggle, description and error feedback"
  />

  <div
    class="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start 2xl:grid-cols-3"
  >
    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Default</h3>

      <PasswordField
        v-model="value"
        label="Password"
        name="password"
        :description="`Current value: ${value}`"
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">New password</h3>

      <PasswordField
        label="New password"
        name="new_password"
        autocomplete="new-password"
        description="At least 8 characters. Use the eye button to check what you typed."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Error</h3>

      <PasswordField
        label="Password"
        name="invalid_password"
        default-value="abc"
        error="The password must be at least 8 characters."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>
      <PasswordField
        label="Current password"
        name="current_password"
        default-value="hunter2-secret"
        disabled
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Read-only</h3>
      <PasswordField
        label="Recovery key"
        name="recovery_key"
        default-value="7Hq2-vX9p-Lm4c"
        readonly
        description="You can show it, but not change it."
      />
    </div>

    <div class="space-y-3">
      <h3 class="text-sm font-medium text-muted-foreground">Required</h3>
      <PasswordField
        label="Confirm password"
        name="password_confirmation"
        autocomplete="new-password"
        required
      />
    </div>
  </div>
</template>

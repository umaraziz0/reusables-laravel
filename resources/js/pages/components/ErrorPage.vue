<script setup lang="ts">
import type { SelectFieldOption } from '@/components/form/SelectField.vue';

import { Head } from '@inertiajs/vue3';
import { computed, ref } from 'vue';

import SelectField from '@/components/form/SelectField.vue';
import Heading from '@/components/Heading.vue';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import ErrorPage from '@/pages/ErrorPage.vue';
import { errorPage } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Error Page',
          href: errorPage().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

/**
 * The statuses with copy of their own, plus 405 and 502 to show the fallback
 * copy for each family.
 */
const statusOptions = [
  { value: 403, label: '403 Forbidden' },
  { value: 404, label: '404 Not Found' },
  { value: 405, label: '405 Method Not Allowed (fallback)' },
  { value: 419, label: '419 Page Expired' },
  { value: 429, label: '429 Too Many Requests' },
  { value: 500, label: '500 Server Error' },
  { value: 502, label: '502 Bad Gateway (fallback)' },
  { value: 503, label: '503 Service Unavailable' },
] satisfies Array<SelectFieldOption>;

// --- Refs --- //

const selectedStatus = ref<string | number>(404);

// --- Computed --- //

const status = computed<number>(() => Number(selectedStatus.value));
</script>

<template>
  <Heading
    title="Error Page"
    description="The page web requests get when they fail. With debug on, server errors show the debug screen instead, so preview them here."
  />

  <SelectField
    v-model="selectedStatus"
    label="Status"
    name="status"
    class="max-w-xs"
    :options="statusOptions"
  />

  <div class="overflow-hidden rounded-lg border border-border">
    <ErrorPage :status="status" />
  </div>

  <!-- After the embedded page, so its title wins over the page's own. -->
  <Head title="Error Page" />
</template>

<script setup lang="ts">
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

import { Head, Link } from '@inertiajs/vue3';
import { Slash } from '@lucide/vue';

import {
  formInputField,
  formPhoneNumberField,
} from '@/actions/App/Http/Controllers/ComponentPreviewController';
import Breadcrumbs from '@/components/Breadcrumbs.vue';
import Heading from '@/components/Heading.vue';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { dashboard } from '@/routes';
import { breadcrumbs, index as componentsIndex } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Breadcrumbs',
          href: breadcrumbs().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const collapsedItems: Array<BreadcrumbItemType> = [
  { title: 'Components', href: componentsIndex().url },
  { title: 'Form', href: formInputField().url },
];

const dataDrivenItems: Array<BreadcrumbItemType> = [
  { title: 'Dashboard', href: dashboard().url },
  { title: 'Components', href: componentsIndex().url },
  { title: 'Form', href: formInputField().url },
  { title: 'Phone Number Field', href: formPhoneNumberField().url },
];
</script>

<template>
  <Head title="Breadcrumbs" />

  <Heading
    title="Breadcrumbs"
    description="Shows where the current page sits in the navigation hierarchy"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Basic with Inertia links
    </h3>
    <p class="text-sm text-muted-foreground">
      Render an Inertia <code>Link</code> through the
      <code>BreadcrumbLink</code> <code>render</code> slot so navigation stays
      client-side.
    </p>
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink>
            <template #render="{ props }">
              <Link v-bind="props" :href="dashboard()">Dashboard</Link>
            </template>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink>
            <template #render="{ props }">
              <Link v-bind="props" :href="componentsIndex()">Components</Link>
            </template>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink>
            <template #render="{ props }">
              <Link v-bind="props" :href="formInputField()">Form</Link>
            </template>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Phone Number Field</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Custom separator</h3>
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink>
            <template #render="{ props }">
              <Link v-bind="props" :href="dashboard()">Dashboard</Link>
            </template>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Slash />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink>
            <template #render="{ props }">
              <Link v-bind="props" :href="componentsIndex()">Components</Link>
            </template>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Slash />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink>
            <template #render="{ props }">
              <Link v-bind="props" :href="formInputField()">Form</Link>
            </template>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <Slash />
        </BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Phone Number Field</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Collapsed with dropdown
    </h3>
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink>
            <template #render="{ props }">
              <Link v-bind="props" :href="dashboard()">Dashboard</Link>
            </template>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              class="flex items-center gap-1 rounded-md hover:text-foreground"
              aria-label="Show hidden breadcrumbs"
            >
              <BreadcrumbEllipsis class="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem
                v-for="item in collapsedItems"
                :key="item.title"
              >
                <template #render="{ props }">
                  <Link v-bind="props" :href="item.href">{{ item.title }}</Link>
                </template>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Phone Number Field</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Data-driven (app Breadcrumbs component)
    </h3>
    <Breadcrumbs :breadcrumbs="dataDrivenItems" />
  </section>
</template>

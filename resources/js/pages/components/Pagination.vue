<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { ref } from 'vue';

import Heading from '@/components/Heading.vue';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLink,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { pagination } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Pagination',
          href: pagination().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const itemsPerPage = 10;

const controlledTotal = 120;

// --- State --- //

const controlledPage = ref(3);
</script>

<template>
  <Head title="Pagination" />

  <Heading
    title="Pagination"
    description="Navigation between pages of results"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Default</h3>
    <Pagination :total="100" :page-size="itemsPerPage" :default-page="2">
      <PaginationContent v-slot="{ state }">
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem v-for="item in state.items" :key="item">
          <PaginationLink v-if="typeof item === 'number'" :page="item" />
          <PaginationEllipsis v-else />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      With first and last
    </h3>
    <Pagination :total="200" :page-size="itemsPerPage" :default-page="10">
      <PaginationContent v-slot="{ state }" class="flex-wrap justify-center">
        <PaginationItem>
          <PaginationFirst />
        </PaginationItem>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem v-for="item in state.items" :key="item">
          <PaginationLink v-if="typeof item === 'number'" :page="item" />
          <PaginationEllipsis v-else />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
        <PaginationItem>
          <PaginationLast />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Show edges with more siblings
    </h3>
    <Pagination
      :total="500"
      :page-size="itemsPerPage"
      :default-page="25"
      :siblings="2"
    >
      <PaginationContent v-slot="{ state }" class="flex-wrap justify-center">
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem v-for="item in state.items" :key="item">
          <PaginationLink v-if="typeof item === 'number'" :page="item" />
          <PaginationEllipsis v-else />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Few pages</h3>
    <Pagination :total="30" :page-size="itemsPerPage">
      <PaginationContent v-slot="{ state }">
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem v-for="item in state.items" :key="item">
          <PaginationLink v-if="typeof item === 'number'" :page="item" />
          <PaginationEllipsis v-else />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Controlled</h3>
    <Pagination
      v-model:page="controlledPage"
      :total="controlledTotal"
      :page-size="itemsPerPage"
    >
      <PaginationContent v-slot="{ state }">
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem v-for="item in state.items" :key="item">
          <PaginationLink v-if="typeof item === 'number'" :page="item" />
          <PaginationEllipsis v-else />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
    <p class="text-center text-sm text-muted-foreground">
      Page {{ controlledPage }} of
      {{ Math.ceil(controlledTotal / itemsPerPage) }}
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Disabled</h3>
    <Pagination :total="100" :page-size="itemsPerPage" disabled>
      <PaginationContent v-slot="{ state }">
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem v-for="item in state.items" :key="item">
          <PaginationLink v-if="typeof item === 'number'" :page="item" />
          <PaginationEllipsis v-else />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  </section>
</template>

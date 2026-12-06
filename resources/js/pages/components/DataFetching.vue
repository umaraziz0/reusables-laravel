<script setup lang="ts">
import type { UsersPage, UsersScenario } from '@/lib/api/users';
import type { UserResource } from '@/types/api/UserResource';

import { Head } from '@inertiajs/vue3';
import { AlertCircle, RefreshCw } from '@lucide/vue';
import { keepPreviousData, useQuery } from '@tanstack/vue-query';
import { Duration, Effect } from 'effect';
import { computed, ref, watch } from 'vue';

import Heading from '@/components/Heading.vue';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import {
  isApiRequestFailed,
  isApiResponseInvalid,
  runQuery,
} from '@/lib/api/client';
import { fetchUsers } from '@/lib/api/users';
import { dataFetching } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Data Fetching',
          href: dataFetching().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const scenarios: Array<{ value: UsersScenario; label: string }> = [
  { value: 'success', label: 'Success' },
  { value: 'empty', label: 'Empty' },
  { value: 'invalid', label: 'Invalid response' },
  { value: 'error', label: 'Server error' },
];

/** Holds the first response long enough to see the loading state. */
const previewLatency = Duration.millis(600);

const joinedFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
});

// --- State --- //

const scenario = ref<UsersScenario>('success');
const page = ref(1);
const hasLoadedUsers = ref(false);

// --- Hooks --- //

const {
  data: usersPage,
  error,
  isPending,
  isError,
  isFetching,
  isPlaceholderData,
  refetch,
} = useQuery<UsersPage, Error>({
  queryKey: ['components', 'data-fetching', 'users', scenario, page],
  queryFn: ({ signal }) =>
    runQuery(
      fetchUsers({ scenario: scenario.value, page: page.value }).pipe(
        // Only the first load has no rows to keep on screen while it loads.
        Effect.delay(hasLoadedUsers.value ? Duration.zero : previewLatency),
      ),
      { signal },
    ),
  placeholderData: keepPreviousData,
  retry: false,
});

watch(usersPage, (value) => {
  if (value) {
    hasLoadedUsers.value = true;
  }
});

// --- Computed -- //

const errorMessage = computed(() => {
  if (isApiRequestFailed(error.value) && error.value.reason === 'network') {
    return {
      title: 'No connection',
      description: 'The server could not be reached. Check your connection.',
    };
  }

  if (isApiRequestFailed(error.value) && error.value.reason === 'timeout') {
    return {
      title: 'Request timed out',
      description: 'The server took too long to respond.',
    };
  }

  if (isApiRequestFailed(error.value)) {
    const status = error.value.status ? ` (status ${error.value.status})` : '';

    return {
      title: 'Request failed',
      description: `${error.value.message}${status}`,
    };
  }

  if (isApiResponseInvalid(error.value)) {
    return {
      title: 'Invalid response',
      description: 'The response did not match the users page schema.',
    };
  }

  return {
    title: 'Something went wrong',
    description: error.value?.message ?? 'The users could not be loaded.',
  };
});

// --- Methods --- //

function selectScenario(value: UsersScenario): void {
  scenario.value = value;

  page.value = 1;
}

function formatPhone(user: UserResource): string {
  if (!user.phone_number) {
    return '—';
  }

  return `${user.country_code ?? ''} ${user.phone_number}`.trim();
}

function formatJoined(createdAt: string | null): string {
  if (!createdAt) {
    return '—';
  }

  return joinedFormatter.format(new Date(createdAt.replace(' ', 'T')));
}
</script>

<template>
  <Head title="Data Fetching" />

  <Heading
    title="Data Fetching"
    description="Users fetched client-side with TanStack Query, with the request and response validation handled by Effect"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Users</h3>

    <div class="flex flex-wrap items-center gap-2">
      <Button
        v-for="option in scenarios"
        :key="option.value"
        size="sm"
        :variant="scenario === option.value ? 'default' : 'outline'"
        :aria-pressed="scenario === option.value"
        @click="selectScenario(option.value)"
      >
        {{ option.label }}
      </Button>

      <Button
        size="sm"
        variant="ghost"
        :disabled="isFetching"
        class="ml-auto"
        @click="refetch()"
      >
        <RefreshCw :class="{ 'animate-spin': isFetching }" />
        Refetch
      </Button>
    </div>

    <div v-if="isPending" class="space-y-3" aria-busy="true">
      <Skeleton v-for="row in 5" :key="row" class="h-8 w-full" />
    </div>

    <Alert v-else-if="isError" variant="destructive">
      <AlertCircle />
      <AlertTitle>{{ errorMessage.title }}</AlertTitle>
      <AlertDescription>
        <p>{{ errorMessage.description }}</p>
      </AlertDescription>
    </Alert>

    <template v-else-if="usersPage">
      <Table
        :class="{ 'opacity-60 transition-opacity': isPlaceholderData }"
        :aria-busy="isPlaceholderData"
      >
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead class="text-right">Joined</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="usersPage.users.length > 0">
            <TableRow
              v-for="user in usersPage.users"
              :key="user.uuid ?? user.email"
            >
              <TableCell class="font-medium">{{ user.name }}</TableCell>
              <TableCell>{{ user.email }}</TableCell>
              <TableCell class="whitespace-nowrap">
                {{ formatPhone(user) }}
              </TableCell>
              <TableCell class="text-right whitespace-nowrap">
                {{ formatJoined(user.created_at) }}
              </TableCell>
            </TableRow>
          </template>
          <TableEmpty v-else :colspan="4">No users found.</TableEmpty>
        </TableBody>
      </Table>

      <div class="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p class="text-sm whitespace-nowrap text-muted-foreground">
          <template v-if="usersPage.meta.from">
            Showing {{ usersPage.meta.from }}–{{ usersPage.meta.to }} of
            {{ usersPage.meta.total }}
          </template>
          <template v-else>No users on this page</template>
        </p>
        <Pagination
          v-slot="{ page: currentPage }"
          v-model:page="page"
          :total="usersPage.meta.total"
          :items-per-page="usersPage.meta.per_page"
          class="mx-0 w-auto"
        >
          <PaginationContent v-slot="{ items }">
            <PaginationPrevious />
            <template
              v-for="(item, index) in items"
              :key="item.type === 'page' ? item.value : `ellipsis-${index}`"
            >
              <PaginationItem
                v-if="item.type === 'page'"
                :value="item.value"
                :is-active="item.value === currentPage"
              >
                {{ item.value }}
              </PaginationItem>
              <PaginationEllipsis v-else :index="index" />
            </template>
            <PaginationNext />
          </PaginationContent>
        </Pagination>
      </div>
    </template>
  </section>
</template>

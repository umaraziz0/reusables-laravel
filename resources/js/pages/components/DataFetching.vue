<script setup lang="ts">
import type { Pagination as PaginatedResource } from '@/types/api/Pagination';
import type { UserResource } from '@/types/api/UserResource';

import { Deferred, Head, router, WhenVisible } from '@inertiajs/vue3';
import { AlertCircle, RefreshCw } from '@lucide/vue';
import { computed, ref } from 'vue';

import Heading from '@/components/Heading.vue';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Pagination,
  PaginationList,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Scorecard } from '@/components/ui/scorecard';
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

// --- Types --- //

/** Mirrors `App\Enums\DataFetchingScenario`. */
type DataFetchingScenario = 'success' | 'empty' | 'error';

type UserStats = {
  readonly total: number;
  readonly verified: number;
  readonly joinedThisWeek: number;
};

// --- Props --- //

/**
 * `stats` and `users` are deferred, so they are `undefined` until their
 * group loads. `latestUsers` is optional: it stays `undefined` until its
 * widget scrolls into view.
 */
const props = defineProps<{
  scenario: DataFetchingScenario;
  stats?: UserStats;
  users?: PaginatedResource<UserResource>;
  latestUsers?: ReadonlyArray<UserResource>;
}>();

// --- Constants --- //

const scenarios: Array<{ value: DataFetchingScenario; label: string }> = [
  { value: 'success', label: 'Success' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Server error' },
];

const joinedFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
});

// --- State --- //

/** The scenario a reload is fetching, so its button shows as picked before the response arrives. */
const pendingScenario = ref<DataFetchingScenario>();

const selectedScenario = computed(
  () => pendingScenario.value ?? props.scenario,
);

// --- Methods --- //

/**
 * Reloads only the users widget. The query lands in the URL, so a full
 * reload shows the same scenario and page.
 *
 * It's a sync partial visit rather than `router.reload`, which is always
 * async: Inertia cancels a sync visit still in flight when the next one
 * starts, so an older scenario or page can't land after the newer pick. The
 * deferred `stats` and the `latestUsers` load stay async and keep running.
 */
const reloadUsers = (
  query: { scenario?: DataFetchingScenario; page?: number } = {},
): void => {
  router.visit(window.location.href, {
    data: query,
    only: ['users', 'scenario'],
    preserveState: true,
    preserveScroll: true,
    onStart: () => {
      pendingScenario.value = query.scenario;
    },
    onFinish: () => {
      pendingScenario.value = undefined;
    },
  });
};

const formatPhone = (user: UserResource): string => {
  if (!user.phone_number) {
    return '—';
  }

  return `${user.country_code ?? ''} ${user.phone_number}`.trim();
};

const formatJoined = (createdAt: string | null): string => {
  if (!createdAt) {
    return '—';
  }

  return joinedFormatter.format(new Date(createdAt.replace(' ', 'T')));
};
</script>

<template>
  <Head title="Data Fetching" />

  <Heading
    title="Data Fetching"
    description="A dashboard that renders before its data arrives. The stats and the users table are deferred props in separate groups, so they load in parallel; the latest sign-ups load only when scrolled into view."
  />

  <div class="space-y-10">
    <section class="space-y-4" aria-labelledby="stats-heading">
      <h3 id="stats-heading" class="text-sm font-medium text-muted-foreground">
        Stats
      </h3>

      <div class="grid gap-4 sm:grid-cols-3">
        <Deferred data="stats">
          <template #fallback>
            <Scorecard title="Total users" loading />
            <Scorecard title="Verified" loading />
            <Scorecard title="Joined this week" loading />
          </template>

          <template v-if="stats">
            <Scorecard title="Total users" :value="stats.total" />
            <Scorecard title="Verified" :value="stats.verified" />
            <Scorecard title="Joined this week" :value="stats.joinedThisWeek" />
          </template>
        </Deferred>
      </div>
    </section>

    <section class="space-y-4" aria-labelledby="users-heading">
      <h3 id="users-heading" class="text-sm font-medium text-muted-foreground">
        Users
      </h3>

      <div class="flex flex-wrap items-center gap-2">
        <Button
          v-for="option in scenarios"
          :key="option.value"
          size="sm"
          :variant="selectedScenario === option.value ? 'default' : 'outline'"
          :aria-pressed="selectedScenario === option.value"
          @click="reloadUsers({ scenario: option.value, page: 1 })"
        >
          {{ option.label }}
        </Button>
      </div>

      <!--
        The skeleton shows on the first load and, through Deferred's
        `reloading`, on every reload. A header, ten rows and the pagination:
        the table's own height, so nothing below it moves when it loads.
      -->
      <Deferred data="users">
        <template #fallback>
          <div class="space-y-3" aria-busy="true">
            <Skeleton v-for="row in 12" :key="row" class="h-8 w-full" />
          </div>
        </template>

        <template #rescue="{ reloading }">
          <div v-if="reloading" class="space-y-3" aria-busy="true">
            <Skeleton v-for="row in 12" :key="row" class="h-8 w-full" />
          </div>
          <Alert v-else variant="destructive">
            <AlertCircle />
            <AlertTitle>Users could not be loaded</AlertTitle>
            <AlertDescription>
              <p>
                The rest of the page loaded. Retry, or pick another scenario.
              </p>
              <Button
                size="sm"
                variant="outline"
                class="mt-2"
                @click="reloadUsers()"
              >
                <RefreshCw />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </template>

        <template #default="{ reloading }">
          <div v-if="reloading" class="space-y-3" aria-busy="true">
            <Skeleton v-for="row in 12" :key="row" class="h-8 w-full" />
          </div>
          <div v-else-if="users" class="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead class="text-right">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <template v-if="users.data.length > 0">
                  <TableRow
                    v-for="user in users.data"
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

            <div
              class="flex flex-col items-center justify-between gap-4 sm:flex-row"
            >
              <p class="text-sm whitespace-nowrap text-muted-foreground">
                <template v-if="users.meta.from">
                  Showing {{ users.meta.from }}–{{ users.meta.to }} of
                  {{ users.meta.total }}
                </template>
                <template v-else>No users on this page</template>
              </p>
              <Pagination
                :page="users.meta.current_page"
                :total="users.meta.total"
                :page-size="users.meta.per_page"
                class="mx-0 w-auto"
                @update:page="(page: number) => reloadUsers({ page })"
              >
                <PaginationList v-slot="{ state }">
                  <PaginationItem>
                    <PaginationPrevious />
                  </PaginationItem>
                  <PaginationItem v-for="item in state.items" :key="item">
                    <PaginationLink
                      v-if="typeof item === 'number'"
                      :page="item"
                    />
                    <PaginationEllipsis v-else />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext />
                  </PaginationItem>
                </PaginationList>
              </Pagination>
            </div>
          </div>
        </template>
      </Deferred>
    </section>

    <section class="space-y-4" aria-labelledby="latest-users-heading">
      <h3
        id="latest-users-heading"
        class="text-sm font-medium text-muted-foreground"
      >
        Latest sign-ups
      </h3>

      <WhenVisible data="latestUsers" :buffer="100">
        <template #fallback>
          <div class="space-y-3" aria-busy="true">
            <Skeleton v-for="row in 5" :key="row" class="h-10 w-full" />
          </div>
        </template>

        <ul
          v-if="latestUsers"
          class="divide-y rounded-md border"
          data-test="latest-users"
        >
          <li
            v-for="user in latestUsers"
            :key="user.uuid ?? user.email"
            class="flex items-center justify-between gap-4 px-4 py-3 text-sm"
          >
            <div class="min-w-0">
              <p class="truncate font-medium">{{ user.name }}</p>
              <p class="truncate text-muted-foreground">{{ user.email }}</p>
            </div>
            <span class="whitespace-nowrap text-muted-foreground">
              {{ formatJoined(user.created_at) }}
            </span>
          </li>
        </ul>
      </WhenVisible>
    </section>
  </div>
</template>

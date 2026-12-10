<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import { computed } from 'vue';

import SiteFooter from '@/components/SiteFooter.vue';
import SiteHeader from '@/components/SiteHeader.vue';
import { Button, buttonVariants } from '@/components/ui/button';
import { home } from '@/routes';
import {
  HTTP_FORBIDDEN,
  HTTP_NOT_FOUND,
  HTTP_SERVER_ERROR,
  HTTP_SERVICE_UNAVAILABLE,
  HTTP_SESSION_EXPIRED,
  HTTP_TOO_MANY_REQUESTS,
} from '@/types/api/HttpStatus';

interface ErrorCopy {
  title: string;
  message: string;
}

const props = defineProps<{
  status: number;
}>();

// --- Constants --- //

/**
 * Copy for any `4xx` or `5xx` status without copy of its own.
 */
const clientErrorCopy: ErrorCopy = {
  title: 'Request failed',
  message: "Something's wrong with this request.",
};

const serverErrorCopy: ErrorCopy = {
  title: 'Server error',
  message: 'Something went wrong on our end. Try again in a few minutes.',
};

/**
 * Copy for the statuses users run into most.
 */
const copyByStatus = new Map<number, ErrorCopy>([
  [
    HTTP_FORBIDDEN,
    {
      title: 'Access denied',
      message: "You don't have access to this page.",
    },
  ],
  [
    HTTP_NOT_FOUND,
    {
      title: 'Page not found',
      message: "We couldn't find the page you were looking for.",
    },
  ],
  [
    HTTP_SESSION_EXPIRED,
    {
      title: 'Page expired',
      message: 'This page expired. Refresh it and try again.',
    },
  ],
  [
    HTTP_TOO_MANY_REQUESTS,
    {
      title: 'Too many requests',
      message: 'Wait a moment, then try again.',
    },
  ],
  [HTTP_SERVER_ERROR, serverErrorCopy],
  [
    HTTP_SERVICE_UNAVAILABLE,
    {
      title: 'Down for maintenance',
      message: "We're doing some maintenance. Check back soon.",
    },
  ],
]);

// --- Computed --- //

const copy = computed<ErrorCopy>(
  () =>
    copyByStatus.get(props.status) ??
    (props.status >= HTTP_SERVER_ERROR ? serverErrorCopy : clientErrorCopy),
);

/**
 * During maintenance the home page is down too, so the page offers a reload
 * instead of a link.
 */
const isUnderMaintenance = computed<boolean>(
  () => props.status === HTTP_SERVICE_UNAVAILABLE,
);

// --- Methods --- //

const reload = (): void => window.location.reload();
</script>

<template>
  <Head :title="copy.title" />

  <div class="flex min-h-svh flex-col bg-background text-foreground">
    <SiteHeader />

    <main
      data-slot="error-page"
      class="flex flex-1 items-center justify-center px-4 py-24 md:px-6"
    >
      <div class="flex max-w-md flex-col items-center gap-4 text-center">
        <p
          data-slot="error-page-status"
          class="text-sm font-medium text-muted-foreground"
        >
          Error {{ status }}
        </p>
        <h1 class="text-3xl font-semibold tracking-tight">
          {{ copy.title }}
        </h1>
        <p class="text-muted-foreground">{{ copy.message }}</p>

        <Button v-if="isUnderMaintenance" class="mt-4" @click="reload">
          Try again
        </Button>
        <Link v-else :href="home()" :class="[buttonVariants(), 'mt-4']">
          Go home
        </Link>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>

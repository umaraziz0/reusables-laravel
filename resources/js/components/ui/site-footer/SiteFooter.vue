<script setup lang="ts">
import type { SiteFooterColumn } from './types';
import type { HTMLAttributes } from 'vue';

import { Link } from '@inertiajs/vue3';
import { cn } from 'cn';

const props = withDefaults(
  defineProps<{
    columns?: Array<SiteFooterColumn>;
    class?: HTMLAttributes['class'];
  }>(),
  {
    columns: () => [],
  },
);
</script>

<template>
  <footer
    data-slot="site-footer"
    :class="
      cn('border-t border-border bg-background text-foreground', props.class)
    "
  >
    <div class="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-10 md:px-6">
      <div
        data-slot="site-footer-columns"
        class="flex flex-col gap-10 md:flex-row md:items-start md:justify-between"
      >
        <div class="max-w-sm space-y-3">
          <div data-slot="site-footer-logo">
            <slot name="logo" />
          </div>
          <div
            v-if="$slots.text"
            data-slot="site-footer-text"
            class="text-sm text-muted-foreground"
          >
            <slot name="text" />
          </div>
        </div>

        <div
          v-if="props.columns.length > 0"
          class="grid flex-1 grid-cols-1 gap-8 md:grid-cols-3"
        >
          <nav
            v-for="column in props.columns"
            :key="column.title"
            :aria-label="column.title"
            class="space-y-3"
          >
            <p class="text-sm font-medium text-foreground">
              {{ column.title }}
            </p>
            <ul class="space-y-2">
              <li
                v-for="link in column.links"
                :key="`${link.title}-${link.href}`"
              >
                <Link
                  :href="link.href"
                  class="rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {{ link.title }}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div
        v-if="$slots.copyright"
        data-slot="site-footer-copyright"
        class="border-t border-border pt-6 text-sm text-muted-foreground"
      >
        <slot name="copyright" />
      </div>
    </div>
  </footer>
</template>

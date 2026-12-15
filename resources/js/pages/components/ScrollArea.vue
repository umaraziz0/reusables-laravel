<script setup lang="ts">
import type { ScrollAreaType } from '@/components/ui/scroll-area';

import { Head } from '@inertiajs/vue3';
import { ArrowDown } from '@lucide/vue';
import { ref } from 'vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaScrollToEnd,
} from '@/components/ui/scroll-area';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { scrollArea } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Scroll Area',
          href: scrollArea().url,
        },
      ],
    },
  ],
});

// --- Data --- //

const tags = Array.from(
  { length: 50 },
  (_, index) => `v1.2.0-beta.${50 - index}`,
);

const shortTags = tags.slice(0, 20);

const swatches = [
  { name: 'Sand', color: '#e6d8bf' },
  { name: 'Clay', color: '#c98b6b' },
  { name: 'Rust', color: '#a4502f' },
  { name: 'Moss', color: '#7d8b5a' },
  { name: 'Sage', color: '#b5c2a3' },
  { name: 'Fog', color: '#c9d1d6' },
  { name: 'Slate', color: '#5b6b78' },
  { name: 'Ink', color: '#2b2f36' },
];

const releases = [
  {
    version: 'v1.12.0',
    date: 'Oct 28, 2026',
    status: 'Latest',
    downloads: '18,204',
    size: '4.3 MB',
    node: '20+',
  },
  {
    version: 'v1.11.2',
    date: 'Oct 14, 2026',
    status: 'Stable',
    downloads: '26,931',
    size: '4.2 MB',
    node: '20+',
  },
  {
    version: 'v1.11.1',
    date: 'Oct 2, 2026',
    status: 'Stable',
    downloads: '9,412',
    size: '4.2 MB',
    node: '20+',
  },
  {
    version: 'v1.11.0',
    date: 'Sep 23, 2026',
    status: 'Stable',
    downloads: '31,077',
    size: '4.2 MB',
    node: '20+',
  },
  {
    version: 'v1.10.3',
    date: 'Sep 9, 2026',
    status: 'Stable',
    downloads: '12,640',
    size: '4.1 MB',
    node: '18+',
  },
  {
    version: 'v1.10.2',
    date: 'Aug 27, 2026',
    status: 'Stable',
    downloads: '8,315',
    size: '4.1 MB',
    node: '18+',
  },
  {
    version: 'v1.10.1',
    date: 'Aug 18, 2026',
    status: 'Stable',
    downloads: '5,902',
    size: '4.1 MB',
    node: '18+',
  },
  {
    version: 'v1.10.0',
    date: 'Aug 5, 2026',
    status: 'Stable',
    downloads: '22,486',
    size: '4.0 MB',
    node: '18+',
  },
  {
    version: 'v1.9.4',
    date: 'Jul 21, 2026',
    status: 'Deprecated',
    downloads: '3,118',
    size: '3.9 MB',
    node: '18+',
  },
  {
    version: 'v1.9.3',
    date: 'Jul 8, 2026',
    status: 'Deprecated',
    downloads: '2,764',
    size: '3.9 MB',
    node: '18+',
  },
  {
    version: 'v1.9.2',
    date: 'Jun 24, 2026',
    status: 'Deprecated',
    downloads: '1,950',
    size: '3.9 MB',
    node: '18+',
  },
  {
    version: 'v1.9.1',
    date: 'Jun 10, 2026',
    status: 'Deprecated',
    downloads: '1,208',
    size: '3.8 MB',
    node: '18+',
  },
];

const notes = [
  {
    version: 'v1.12.0',
    date: 'Oct 28',
    text: 'Scroll areas follow streamed content and stop when you scroll up.',
  },
  {
    version: 'v1.11.2',
    date: 'Oct 14',
    text: 'Focus returns to the right trigger when a nested dialog closes.',
  },
  {
    version: 'v1.11.1',
    date: 'Oct 2',
    text: 'Date pickers keep the selected month when the locale changes.',
  },
  {
    version: 'v1.11.0',
    date: 'Sep 23',
    text: 'Menus open on Arrow Down and skip disabled items while typing.',
  },
  {
    version: 'v1.10.3',
    date: 'Sep 9',
    text: 'Toasts pause their timers while the window is in the background.',
  },
  {
    version: 'v1.10.2',
    date: 'Aug 27',
    text: 'Sliders snap to the nearest step when dragged past either end.',
  },
  {
    version: 'v1.10.1',
    date: 'Aug 18',
    text: 'Tooltips wait for a short delay before moving to a new trigger.',
  },
  {
    version: 'v1.10.0',
    date: 'Aug 5',
    text: 'Comboboxes can load their options while you type.',
  },
];

const labels = [
  'bug',
  'documentation',
  'enhancement',
  'good first issue',
  'help wanted',
  'performance',
  'accessibility',
  'needs-triage',
  'ready-for-agent',
  'wontfix',
];

const scrollbarTypes: Array<ScrollAreaType> = [
  'hover',
  'scroll',
  'auto',
  'always',
];

const hideDelays = [
  { value: 0, label: 'No delay' },
  { value: 2000, label: '2000 ms delay' },
];

const messages = [
  { from: 'Hollis Grant', subject: 'Launch checklist for Thursday' },
  { from: 'Inès Moreau', subject: 'Updated pricing page copy' },
  { from: 'Kofi Mensah', subject: 'Design review notes' },
  { from: 'Wren Takahashi', subject: 'Q4 roadmap draft' },
  { from: 'Tomasz Wójcik', subject: 'Re: Staging deploy failed' },
  { from: 'Hollis Grant', subject: 'Invoices for October' },
  { from: 'Inès Moreau', subject: 'Customer interview recordings' },
  { from: 'Kofi Mensah', subject: 'New icons for the dashboard' },
  { from: 'Wren Takahashi', subject: 'Offsite agenda' },
  { from: 'Tomasz Wójcik', subject: 'Database migration plan' },
];

// --- State --- //

const tagsController = createScrollAreaController();

const tagsEdge = ref<'start' | 'end' | null>('start');

const chatMessages = ref(
  Array.from({ length: 12 }, (_, index) => ({
    id: index + 1,
    text: `Build step ${index + 1} finished.`,
  })),
);

// --- Methods --- //

const readTagsEdge = (): void => {
  if (tagsController.isAtEnd()) {
    tagsEdge.value = 'end';
  } else if (tagsController.isAtStart()) {
    tagsEdge.value = 'start';
  } else {
    tagsEdge.value = null;
  }
};

const addChatMessage = (): void => {
  const id = chatMessages.value.length + 1;

  chatMessages.value.push({ id, text: `Build step ${id} finished.` });
};
</script>

<template>
  <Head title="Scroll Area" />

  <Heading
    title="Scroll Area"
    description="Themed scrollbars and edge indicators over native scrolling"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Vertical</h3>
    <ScrollArea
      class="h-72 w-56 rounded-md border"
      role="region"
      aria-label="Tags"
    >
      <div class="p-4">
        <h4 class="mb-4 text-sm leading-none font-medium">Tags</h4>
        <ul class="text-sm">
          <li
            v-for="tag in tags"
            :key="tag"
            class="border-b py-2 last:border-b-0"
          >
            {{ tag }}
          </li>
        </ul>
      </div>
    </ScrollArea>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Horizontal</h3>
    <ScrollArea
      orientation="horizontal"
      type="auto"
      class="w-full max-w-md rounded-md border"
      role="region"
      aria-label="Palette"
    >
      <ul class="flex gap-4 p-4">
        <li
          v-for="swatch in swatches"
          :key="swatch.name"
          class="flex w-24 shrink-0 flex-col gap-2 text-sm"
        >
          <div
            class="h-20 rounded-md border"
            :style="{ background: swatch.color }"
          />
          {{ swatch.name }}
        </li>
      </ul>
    </ScrollArea>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Both axes</h3>
    <ScrollArea
      orientation="both"
      type="auto"
      class="h-64 w-full max-w-md rounded-md border"
      role="region"
      aria-label="Releases"
    >
      <table class="w-max text-sm">
        <thead class="sticky top-0 bg-background">
          <tr class="border-b text-left text-muted-foreground">
            <th class="px-4 py-2 font-medium">Version</th>
            <th class="px-4 py-2 font-medium">Released</th>
            <th class="px-4 py-2 font-medium">Status</th>
            <th class="px-4 py-2 font-medium">Downloads</th>
            <th class="px-4 py-2 font-medium">Size</th>
            <th class="px-4 py-2 font-medium">Node</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="release in releases"
            :key="release.version"
            class="border-b last:border-b-0"
          >
            <th scope="row" class="px-4 py-2 text-left font-medium">
              {{ release.version }}
            </th>
            <td class="px-4 py-2">{{ release.date }}</td>
            <td class="px-4 py-2">{{ release.status }}</td>
            <td class="px-4 py-2">{{ release.downloads }}</td>
            <td class="px-4 py-2">{{ release.size }}</td>
            <td class="px-4 py-2">{{ release.node }}</td>
          </tr>
        </tbody>
      </table>
    </ScrollArea>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Edge fades</h3>
    <div class="flex flex-col gap-4">
      <ScrollArea
        fade
        class="h-64 w-72 rounded-md border"
        role="region"
        aria-label="Release notes"
      >
        <div class="space-y-4 p-4">
          <article v-for="note in notes" :key="note.version" class="space-y-1">
            <h4 class="text-sm font-medium">
              {{ note.version }}
              <span class="font-normal text-muted-foreground">
                {{ note.date }}
              </span>
            </h4>
            <p class="text-sm text-muted-foreground">{{ note.text }}</p>
          </article>
        </div>
      </ScrollArea>
      <ScrollArea
        fade
        orientation="horizontal"
        class="w-full max-w-sm rounded-md border"
        role="region"
        aria-label="Labels"
      >
        <ul class="flex gap-2 p-3">
          <li
            v-for="label in labels"
            :key="label"
            class="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium"
          >
            {{ label }}
          </li>
        </ul>
      </ScrollArea>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Maximum height and fade colour
    </h3>
    <p class="max-w-md text-sm text-muted-foreground">
      With a max height, a short list takes only the room it needs and a long
      one scrolls. Set --scroll-area-fade to the colour behind the content.
    </p>
    <div class="grid max-w-md grid-cols-2 items-start gap-4">
      <ScrollArea
        fade
        class="max-h-40 rounded-md border bg-muted [--scroll-area-fade:var(--muted)]"
        role="region"
        aria-label="Long list"
      >
        <ul class="p-3 text-sm">
          <li v-for="tag in tags" :key="tag" class="py-1">{{ tag }}</li>
        </ul>
      </ScrollArea>
      <ScrollArea
        fade
        class="max-h-40 rounded-md border bg-muted [--scroll-area-fade:var(--muted)]"
        role="region"
        aria-label="Short list"
      >
        <ul class="p-3 text-sm">
          <li v-for="tag in tags.slice(0, 2)" :key="tag" class="py-1">
            {{ tag }}
          </li>
        </ul>
      </ScrollArea>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      When scrollbars show
    </h3>
    <div class="grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
      <div
        v-for="scrollbarType in scrollbarTypes"
        :key="scrollbarType"
        class="space-y-2"
      >
        <code class="text-xs text-muted-foreground">
          type="{{ scrollbarType }}"
        </code>
        <ScrollArea
          :type="scrollbarType"
          class="h-40 rounded-md border"
          :data-test="`type-${scrollbarType}`"
        >
          <ul class="p-3 text-sm">
            <li v-for="tag in shortTags" :key="tag" class="py-1">
              {{ tag }}
            </li>
          </ul>
        </ScrollArea>
      </div>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Hide delay</h3>
    <div class="grid max-w-md grid-cols-2 gap-4">
      <div v-for="delay in hideDelays" :key="delay.value" class="space-y-2">
        <span class="text-xs text-muted-foreground">{{ delay.label }}</span>
        <ScrollArea
          type="scroll"
          :scroll-hide-delay="delay.value"
          class="h-40 rounded-md border"
          :data-test="`hide-delay-${delay.value}`"
        >
          <ul class="p-3 text-sm">
            <li v-for="tag in shortTags" :key="tag" class="py-1">
              {{ tag }}
            </li>
          </ul>
        </ScrollArea>
      </div>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Controller</h3>
    <div class="flex flex-wrap items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        @click="tagsController.scrollToStart({ behavior: 'smooth' })"
      >
        Back to top
      </Button>
      <Button
        variant="outline"
        size="sm"
        @click="tagsController.scrollToEnd({ behavior: 'instant' })"
      >
        Jump to the end
      </Button>
      <span class="text-sm text-muted-foreground" data-test="tags-edge">
        Edge: {{ tagsEdge ?? 'none' }}
      </span>
    </div>
    <ScrollArea
      :controller="tagsController"
      class="h-56 w-56 rounded-md border"
      role="region"
      aria-label="Controlled tags"
      @scroll="readTagsEdge"
    >
      <ul class="p-4 text-sm">
        <li v-for="tag in tags" :key="tag" class="py-1">{{ tag }}</li>
      </ul>
    </ScrollArea>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Stick to the end</h3>
    <Button variant="outline" size="sm" @click="addChatMessage">
      Add message
    </Button>
    <ScrollArea
      stick-to-end
      class="h-56 w-full max-w-sm rounded-md border"
      role="log"
      aria-label="Build log"
    >
      <ol class="space-y-2 p-4 font-mono text-xs">
        <li v-for="message in chatMessages" :key="message.id">
          {{ message.text }}
        </li>
      </ol>
      <template #overlay>
        <ScrollAreaScrollToEnd>
          <ArrowDown />
          Jump to latest
        </ScrollAreaScrollToEnd>
      </template>
    </ScrollArea>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Native scrollbars</h3>
    <ScrollArea
      native-scrollbars
      class="h-56 w-full max-w-sm rounded-md border"
      role="region"
      aria-label="Inbox"
    >
      <ul class="divide-y text-sm">
        <li
          v-for="message in messages"
          :key="message.subject"
          class="flex flex-col px-4 py-2"
        >
          {{ message.from }}
          <span class="text-muted-foreground">{{ message.subject }}</span>
        </li>
      </ul>
    </ScrollArea>
  </section>
</template>

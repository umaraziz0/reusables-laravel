<script setup lang="ts">
import type { ImageSource } from '@/components/ui/image';

import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Image } from '@/components/ui/image';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { image } from '@/routes/components';

import heroDesktopUrl from '../../../images/previews/hero-desktop.webp';
import heroMobileUrl from '../../../images/previews/hero-mobile.webp';
import landscapeUrl from '../../../images/previews/landscape.webp';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Image',
          href: image().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const heroSources: Array<ImageSource> = [
  { from: 'md', src: heroDesktopUrl, width: 1600, height: 600 },
];
</script>

<template>
  <Head title="Image" />

  <Heading
    title="Image"
    description="An image that reserves its space and loads when it is needed"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Mobile and desktop images
    </h3>
    <Image
      :src="heroMobileUrl"
      :width="640"
      :height="800"
      :sources="heroSources"
      alt="Sunset over layered hills"
      priority
      class="w-full rounded-lg"
      data-test="art-direction"
    />
    <p class="text-sm text-muted-foreground">
      A tall image on phones and a wide one from the
      <code>md</code> breakpoint up. The browser downloads only the one it
      shows. This image is visible when the page opens, so it also sets
      <code>priority</code> to load right away.
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Default</h3>
    <Image
      :src="landscapeUrl"
      :width="480"
      :height="320"
      alt="Hills under a morning sky"
      class="rounded-lg"
    />
    <p class="text-sm text-muted-foreground">
      Shows at its given width and shrinks to fit a narrower container.
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Fixed size</h3>
    <div class="overflow-x-auto">
      <Image
        :src="landscapeUrl"
        :width="480"
        :height="320"
        alt="Hills under a morning sky"
        class="max-w-none rounded-lg"
      />
    </div>
    <p class="text-sm text-muted-foreground">
      <code>max-w-none</code> keeps the width on every screen.
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Cropped, with a placeholder color
    </h3>
    <Image
      :src="landscapeUrl"
      :width="1200"
      :height="800"
      alt="Hills under a morning sky"
      class="aspect-square w-48 rounded-lg bg-muted object-cover"
    />
    <p class="text-sm text-muted-foreground">
      <code>bg-muted</code> fills the space until the image loads.
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Full width</h3>
    <Image
      :src="landscapeUrl"
      :width="1200"
      :height="800"
      alt="Hills under a morning sky"
      class="w-full rounded-lg"
    />
  </section>
</template>

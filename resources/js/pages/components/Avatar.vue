<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { avatar } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Avatar',
          href: avatar().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const IMAGE_URL = '/apple-touch-icon.png';

const team = [
  { name: 'Ada Lovelace', initials: 'AL' },
  { name: 'Grace Hopper', initials: 'GH' },
  { name: 'Alan Turing', initials: 'AT' },
  { name: 'Katherine Johnson', initials: 'KJ' },
];
</script>

<template>
  <Head title="Avatar" />

  <Heading
    title="Avatar"
    description="An image of a person, with initials as a fallback"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Image</h3>
    <Avatar class="bg-muted">
      <AvatarImage :src="IMAGE_URL" alt="App icon" />
      <AvatarFallback>AI</AvatarFallback>
    </Avatar>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Fallback initials</h3>
    <div class="flex items-center gap-4">
      <Avatar>
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="/missing-avatar.png" alt="Broken image" />
        <AvatarFallback>BI</AvatarFallback>
      </Avatar>
    </div>
    <p class="text-sm text-muted-foreground">
      The second avatar points to an image that does not load, so it shows its
      initials.
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Sizes and shapes</h3>
    <div class="flex items-center gap-4">
      <Avatar class="size-6 bg-muted">
        <AvatarImage :src="IMAGE_URL" alt="App icon" />
        <AvatarFallback class="text-xs">AI</AvatarFallback>
      </Avatar>
      <Avatar class="bg-muted">
        <AvatarImage :src="IMAGE_URL" alt="App icon" />
        <AvatarFallback>AI</AvatarFallback>
      </Avatar>
      <Avatar class="size-12 bg-muted">
        <AvatarImage :src="IMAGE_URL" alt="App icon" />
        <AvatarFallback>AI</AvatarFallback>
      </Avatar>
      <Avatar class="size-12 rounded-lg bg-muted">
        <AvatarImage :src="IMAGE_URL" alt="App icon" />
        <AvatarFallback class="rounded-lg">AI</AvatarFallback>
      </Avatar>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Group</h3>
    <div class="flex -space-x-2">
      <Avatar
        v-for="member in team"
        :key="member.name"
        class="size-9 border-2 border-background"
      >
        <AvatarFallback class="text-xs" :title="member.name">{{
          member.initials
        }}</AvatarFallback>
      </Avatar>
    </div>
  </section>
</template>

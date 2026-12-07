<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { X } from '@lucide/vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { dialog } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Dialog',
          href: dialog().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Dialog" />

  <Heading
    title="Dialog"
    description="A window over the page that asks for the user's attention"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
    <div>
      <Dialog>
        <DialogTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Open dialog</Button>
          </template>
        </DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <div class="flex flex-col gap-2 text-center sm:text-left">
            <DialogTitle>Welcome</DialogTitle>
            <DialogDescription>
              Press Escape, click outside, or use the close button to close this
              dialog.
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Close"
            class="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden [&_svg]:size-4"
          >
            <X aria-hidden="true" />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Confirm</h3>
    <div>
      <Dialog>
        <DialogTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="destructive">Delete file</Button>
          </template>
        </DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <div class="flex flex-col gap-2 text-center sm:text-left">
            <DialogTitle>Delete this file?</DialogTitle>
            <DialogDescription>
              The file will be removed for everyone. This cannot be undone.
            </DialogDescription>
          </div>
          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="secondary">Cancel</Button>
              </template>
            </DialogClose>
            <DialogClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="destructive">Delete</Button>
              </template>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">With form</h3>
    <div>
      <Dialog>
        <DialogTrigger>
          <template #render="{ props }">
            <Button v-bind="props">Edit profile</Button>
          </template>
        </DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <form class="grid gap-6" @submit.prevent>
            <div class="flex flex-col gap-2 text-center sm:text-left">
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>
                Change your name and email, then save.
              </DialogDescription>
            </div>
            <div class="grid gap-4">
              <div class="grid gap-2">
                <Label for="dialog-name">Name</Label>
                <Input id="dialog-name" default-value="Jane Doe" />
              </div>
              <div class="grid gap-2">
                <Label for="dialog-email">Email</Label>
                <Input
                  id="dialog-email"
                  type="email"
                  default-value="jane@example.com"
                />
              </div>
            </div>
            <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <DialogClose>
                <template #render="{ props }">
                  <Button v-bind="props" variant="secondary">Cancel</Button>
                </template>
              </DialogClose>
              <DialogClose>
                <template #render="{ props }">
                  <Button v-bind="props" type="submit">Save</Button>
                </template>
              </DialogClose>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  </section>
</template>

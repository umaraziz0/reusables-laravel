<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { card } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Card',
          href: card().url,
        },
      ],
    },
  ],
});
</script>

<template>
  <Head title="Card" />

  <Heading
    title="Card"
    description="A container that groups related content and actions"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Project overview</CardTitle>
        <CardDescription>A summary of this month's activity.</CardDescription>
      </CardHeader>
      <CardContent>
        <p class="text-sm">
          12 tasks were completed and 3 are still open. The next release is
          planned for the end of the month.
        </p>
      </CardContent>
    </Card>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      With header action
    </h3>
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>You have 3 unread messages.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">Mark all read</Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p class="text-sm text-muted-foreground">
          The action sits in the top right corner of the header.
        </p>
      </CardContent>
    </Card>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">With footer</h3>
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Delete project</CardTitle>
        <CardDescription>
          This removes the project and all of its files.
        </CardDescription>
      </CardHeader>
      <CardFooter class="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive">Delete</Button>
      </CardFooter>
    </Card>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Form</h3>
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Log in</CardTitle>
        <CardDescription>Enter your email and password.</CardDescription>
      </CardHeader>
      <CardContent>
        <form class="grid gap-4" @submit.prevent>
          <div class="grid gap-2">
            <Label for="card-email">Email</Label>
            <Input
              id="card-email"
              type="email"
              placeholder="email@example.com"
            />
          </div>
          <div class="grid gap-2">
            <Label for="card-password">Password</Label>
            <Input id="card-password" type="password" />
          </div>
        </form>
      </CardContent>
      <CardFooter>
        <Button class="w-full">Log in</Button>
      </CardFooter>
    </Card>
  </section>
</template>

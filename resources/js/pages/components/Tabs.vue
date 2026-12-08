<script setup lang="ts">
import type { TabsValueChangeReason } from '@/components/ui/tabs';

import { Head } from '@inertiajs/vue3';
import { Archive, Mail, Reply } from '@lucide/vue';
import { ref } from 'vue';

import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  createTabsController,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  TabsTabIcon,
} from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { tabs } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Tabs',
          href: tabs().url,
        },
      ],
    },
  ],
});

// --- Constants --- //

const workspaceSections = [
  { value: 'overview', label: 'Overview' },
  { value: 'members', label: 'Members' },
  { value: 'projects', label: 'Projects' },
  { value: 'billing', label: 'Billing' },
  { value: 'integrations', label: 'Integrations' },
  { value: 'security', label: 'Security' },
  { value: 'audit-log', label: 'Audit log' },
  { value: 'api-keys', label: 'API keys' },
];

const ranges = [
  {
    value: 'day',
    label: 'Day',
    content: '128 visitors today, up 12% from yesterday.',
  },
  {
    value: 'week',
    label: 'Week',
    content: '1,024 visitors this week, up 8% from last week.',
  },
  {
    value: 'month',
    label: 'Month',
    content: '4,210 visitors this month, down 3% from last month.',
  },
  {
    value: 'year',
    label: 'Year',
    content: '48,930 visitors this year, up 21% from last year.',
  },
];

const projectPanels = [
  {
    value: 'overview',
    content: 'The launch is on track for Friday, with 4 of 6 tasks done.',
  },
  {
    value: 'activity',
    content:
      'Inès Moreau deployed to production and Kofi Mensah left a review.',
  },
  {
    value: 'settings',
    content: 'Rename the project, transfer it to another team or archive it.',
  },
];

// --- State --- //

const mailboxController = createTabsController();
const selectedMailbox = ref<string | null>('inbox');
const lastMailboxChangeReason = ref<TabsValueChangeReason | null>(null);

// --- Methods --- //

const recordMailboxChange = (
  _value: string | null,
  details: { reason: TabsValueChangeReason },
): void => {
  lastMailboxChangeReason.value = details.reason;
};
</script>

<template>
  <Head title="Tabs" />

  <Heading
    title="Tabs"
    description="Switch between related panels with one tab selected at a time"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Default</h3>
    <Tabs default-value="account" class="w-full max-w-md">
      <TabsList aria-label="Account settings">
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="password">Password</TabsTab>
        <TabsTab value="notifications">Notifications</TabsTab>
      </TabsList>
      <TabsPanel value="account">
        Update your name, email address and profile photo.
      </TabsPanel>
      <TabsPanel value="password">
        Change your password and sign out of other devices.
      </TabsPanel>
      <TabsPanel value="notifications">
        Choose which emails and alerts you receive.
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Many tabs (the list scrolls and keeps the selected tab in view)
    </h3>
    <Tabs default-value="overview" class="w-full max-w-md">
      <TabsList aria-label="Workspace">
        <TabsTab
          v-for="section in workspaceSections"
          :key="section.value"
          :value="section.value"
        >
          {{ section.label }}
        </TabsTab>
      </TabsList>
      <TabsPanel
        v-for="section in workspaceSections"
        :key="section.value"
        :value="section.value"
      >
        {{ section.label }} settings for this workspace.
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Vertical</h3>
    <Tabs default-value="general" orientation="vertical" class="max-w-lg">
      <TabsList aria-label="Preferences">
        <TabsTab value="general">General</TabsTab>
        <TabsTab value="security">Security</TabsTab>
        <TabsTab value="integrations">Integrations</TabsTab>
      </TabsList>
      <TabsPanel value="general">
        Choose your language, time zone and the page you start on.
      </TabsPanel>
      <TabsPanel value="security">
        Manage passkeys, signed-in sessions and recovery codes.
      </TabsPanel>
      <TabsPanel value="integrations">
        Connect your calendar and chat apps to get reminders.
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Disabled tab</h3>
    <Tabs default-value="overview" class="w-full max-w-md">
      <TabsList aria-label="Dashboard">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="analytics">Analytics</TabsTab>
        <TabsTab value="reports" disabled>Reports</TabsTab>
      </TabsList>
      <TabsPanel value="overview">
        Revenue, visitors and sign-ups for the last 30 days.
      </TabsPanel>
      <TabsPanel value="analytics">
        Where your visitors come from and the pages they read most.
      </TabsPanel>
      <TabsPanel value="reports">
        Monthly reports are available on the Pro plan.
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">With icons</h3>
    <Tabs default-value="inbox" class="w-full max-w-md">
      <TabsList aria-label="Mail">
        <TabsTab value="inbox">
          <TabsTabIcon>
            <Mail />
          </TabsTabIcon>
          Inbox
        </TabsTab>
        <TabsTab value="replies">
          <TabsTabIcon mirror>
            <Reply />
          </TabsTabIcon>
          Replies
        </TabsTab>
        <TabsTab value="archive">
          <TabsTabIcon>
            <Archive />
          </TabsTabIcon>
          Archive
        </TabsTab>
      </TabsList>
      <TabsPanel value="inbox">
        3 new messages from Inès Moreau and Kofi Mensah.
      </TabsPanel>
      <TabsPanel value="replies">
        Wren Takahashi replied to your message about the launch.
      </TabsPanel>
      <TabsPanel value="archive">
        Messages you archived stay here and in search.
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Manual activation (arrow keys move focus, Enter or Space selects)
    </h3>
    <Tabs default-value="preview" activation="manual" class="w-full max-w-md">
      <TabsList aria-label="Snippet">
        <TabsTab value="preview">Preview</TabsTab>
        <TabsTab value="code">Code</TabsTab>
      </TabsList>
      <TabsPanel value="preview">
        Welcome back, Hollis. You have 3 unread messages.
      </TabsPanel>
      <TabsPanel value="code">
        <Field>
          <FieldLabel>Greeting</FieldLabel>
          <Input default-value="Welcome back, {name}." />
        </Field>
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      No loop (arrow keys stop at the first and last tab)
    </h3>
    <Tabs default-value="day" :loop="false" class="w-full max-w-md">
      <TabsList aria-label="Range">
        <TabsTab
          v-for="range in ranges"
          :key="range.value"
          :value="range.value"
        >
          {{ range.label }}
        </TabsTab>
      </TabsList>
      <TabsPanel
        v-for="range in ranges"
        :key="range.value"
        :value="range.value"
      >
        {{ range.content }}
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Keep mounted (the draft survives switching tabs)
    </h3>
    <Tabs default-value="reply" class="w-full max-w-md">
      <TabsList aria-label="Comment">
        <TabsTab value="reply">Reply</TabsTab>
        <TabsTab value="formatting">Formatting</TabsTab>
      </TabsList>
      <TabsPanel value="reply" keep-mounted>
        <Field>
          <FieldLabel>Message</FieldLabel>
          <Textarea rows="3" placeholder="Write a reply…" />
        </Field>
      </TabsPanel>
      <TabsPanel value="formatting" class="space-y-2">
        <p>Use **bold**, _italics_ and `code` to format your reply.</p>
        <p>Paste a link on its own line to show a preview.</p>
      </TabsPanel>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Animation (panels slide in the direction you move)
    </h3>
    <Tabs default-value="overview" class="w-full max-w-md">
      <TabsList aria-label="Project">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsTab value="settings">Settings</TabsTab>
      </TabsList>
      <div class="grid overflow-hidden *:col-start-1 *:row-start-1">
        <TabsPanel
          v-for="panel in projectPanels"
          :key="panel.value"
          :value="panel.value"
          class="transition-[opacity,translate] duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 data-[activation-direction=left]:data-ending-style:translate-x-4 data-[activation-direction=left]:data-starting-style:-translate-x-4 data-[activation-direction=right]:data-ending-style:-translate-x-4 data-[activation-direction=right]:data-starting-style:translate-x-4 motion-reduce:transition-none"
        >
          {{ panel.content }}
        </TabsPanel>
      </div>
    </Tabs>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Controlled</h3>
    <div class="flex items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        @click="mailboxController.select('sent')"
      >
        Show sent mail
      </Button>
      <span class="text-sm text-muted-foreground">
        Current value: {{ selectedMailbox }}
      </span>
      <span class="text-sm text-muted-foreground">
        Last change: {{ lastMailboxChangeReason ?? 'none' }}
      </span>
    </div>
    <Tabs
      v-model:value="selectedMailbox"
      :controller="mailboxController"
      class="w-full max-w-md"
      @value-change="recordMailboxChange"
    >
      <TabsList aria-label="Mailbox">
        <TabsTab value="inbox">Inbox</TabsTab>
        <TabsTab value="drafts">Drafts</TabsTab>
        <TabsTab value="sent">Sent</TabsTab>
      </TabsList>
      <TabsPanel value="inbox">
        3 unread messages from Hollis Grant and Inès Moreau.
      </TabsPanel>
      <TabsPanel value="drafts">
        2 drafts, the last one edited yesterday at 4:12 PM.
      </TabsPanel>
      <TabsPanel value="sent">
        12 messages sent this week, all delivered.
      </TabsPanel>
    </Tabs>
  </section>
</template>

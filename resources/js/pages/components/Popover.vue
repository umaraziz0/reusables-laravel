<script setup lang="ts">
import type { ChangeDetails } from '@ui-sdk/core';

import { Head } from '@inertiajs/vue3';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CircleQuestionMark,
} from '@lucide/vue';
import { ref } from 'vue';

import SelectField from '@/components/form/SelectField.vue';
import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  createPopoverController,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverShortcut,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { popover } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'Popover',
          href: popover().url,
        },
      ],
    },
  ],
});

// --- Types --- //

type Member = { name: string; role: string };

// --- Constants --- //

const sides = [
  { side: 'top', label: 'Top', icon: ArrowUp },
  { side: 'right', label: 'Right', icon: ArrowRight },
  { side: 'bottom', label: 'Bottom', icon: ArrowDown },
  { side: 'left', label: 'Left', icon: ArrowLeft },
] as const;

const aligns = [
  { align: 'start', label: 'Start' },
  { align: 'center', label: 'Center' },
  { align: 'end', label: 'End' },
] as const;

const modals = [
  {
    modal: false,
    label: 'Non-modal',
    note: 'Tab can leave, and focus leaving closes it.',
  },
  {
    modal: 'trap-focus',
    label: 'Trap focus',
    note: 'Tab stays inside. The page still scrolls and takes clicks.',
  },
  {
    modal: true,
    label: 'Modal',
    note: "Tab stays inside. The page is inert and doesn't scroll.",
  },
] as const;

const roleOptions = ['Admin', 'Editor', 'Viewer'].map((role) => ({
  value: role,
  label: role,
}));

// --- Refs --- //

const isStatusOpen = ref(false);
const lastStatusChange = ref('None yet');
const statusControls = ref<HTMLElement | null>(null);

const isNoteOpen = ref(false);
const note = ref('');
const isAskingToDiscard = ref(false);

const noteField = ref<HTMLTextAreaElement | null>(null);

const members = ref<Array<Member>>([
  { name: 'Hollis Grant', role: 'Owner' },
  { name: 'Inès Moreau', role: 'Editor' },
  { name: 'Kofi Mensah', role: 'Viewer' },
]);

const editingMember = ref<Member | undefined>();
const editingRole = ref<string | number>('');

// --- Hooks --- //

const memberPopover = createPopoverController<Member>();

// --- Methods --- //

const onStatusOpenChange = (next: boolean, details: ChangeDetails): void => {
  const target = (details.event?.target ?? null) as Node | null;

  const isFromControls = statusControls.value?.contains(target) ?? false;

  if (isFromControls && details.reason !== 'escape-key') {
    details.cancel();

    return;
  }

  lastStatusChange.value = `${next ? 'Opened' : 'Closed'} (${details.reason})`;
};

const onNoteInput = (event: Event): void => {
  noteField.value = event.target as HTMLTextAreaElement;

  note.value = noteField.value.value;
};

const keepEditingNote = (): void => {
  isAskingToDiscard.value = false;

  noteField.value?.focus();
};

const closeNote = (): void => {
  isNoteOpen.value = false;

  note.value = '';

  isAskingToDiscard.value = false;
};

const onNoteOpenChange = (next: boolean): void => {
  if (next) {
    isNoteOpen.value = true;

    return;
  }

  closeNote();
};

const onMemberPayloadChange = (payload: unknown): void => {
  const member = payload as Member | undefined;

  if (!member) {
    return;
  }

  editingMember.value = member;

  editingRole.value = member.role;
};

const saveMemberRole = (): void => {
  const member = editingMember.value;

  if (!member) {
    return;
  }

  members.value = members.value.map((entry) =>
    entry.name === member.name
      ? { ...entry, role: String(editingRole.value) }
      : entry,
  );

  memberPopover.close();
};
</script>

<template>
  <Head title="Popover" />

  <Heading
    title="Popover"
    description="A panel beside its trigger for a small task, such as a form or extra details"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Basic</h3>
    <div>
      <Popover>
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Share</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent>
          <div class="grid gap-1.5">
            <PopoverTitle>Share this document</PopoverTitle>
            <PopoverDescription>
              Anyone with the link can view it.
            </PopoverDescription>
          </div>
          <Field>
            <FieldLabel>Link</FieldLabel>
            <Input readonly default-value="acme.app/d/q3-roadmap" />
          </Field>
          <div class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" size="sm">Copy link</Button>
              </template>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Side</h3>
    <div class="flex flex-wrap gap-2">
      <Popover v-for="{ side, label, icon } in sides" :key="side">
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline" size="icon">
              <component :is="icon" />
              <span class="sr-only">{{ label }}</span>
            </Button>
          </template>
        </PopoverTrigger>
        <PopoverContent :side="side" class="w-56">
          <PopoverTitle>{{ label }}</PopoverTitle>
          <PopoverDescription>
            Opens on the {{ side }}, and flips when there isn't room.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Align</h3>
    <div class="flex flex-wrap gap-2">
      <Popover v-for="{ align, label } in aligns" :key="align">
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">{{ label }}</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent :align="align" class="w-56">
          <PopoverTitle>Delivery window</PopoverTitle>
          <PopoverDescription>
            Arrives Tuesday between 9 AM and noon.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Arrow</h3>
    <div class="flex flex-wrap gap-2">
      <Popover v-for="{ side, label } in sides" :key="side">
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline" size="icon">
              <CircleQuestionMark />
              <span class="sr-only">Help ({{ label }})</span>
            </Button>
          </template>
        </PopoverTrigger>
        <PopoverContent :side="side" arrow class="w-56">
          <PopoverTitle>Keyboard shortcuts</PopoverTitle>
          <PopoverDescription>
            Press ? anywhere to see them all.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Modal</h3>
    <div class="flex flex-wrap gap-2">
      <Popover
        v-for="{ modal, label, note: modalNote } in modals"
        :key="label"
        :modal="modal"
      >
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">{{ label }}</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent>
          <div class="grid gap-1.5">
            <PopoverTitle>Add a comment</PopoverTitle>
            <PopoverDescription>{{ modalNote }}</PopoverDescription>
          </div>
          <Field>
            <FieldLabel>Comment</FieldLabel>
            <Textarea default-value="Looks good to me." />
          </Field>
          <div class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" size="sm">Comment</Button>
              </template>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Focus</h3>
    <div class="flex flex-wrap gap-2">
      <Popover>
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Rename</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent>
          <div class="grid gap-1.5">
            <PopoverTitle>Rename file</PopoverTitle>
            <PopoverDescription>
              Focus starts in the first field.
            </PopoverDescription>
          </div>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input default-value="Q3 roadmap.pdf" />
          </Field>
          <div class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" size="sm">Save</Button>
              </template>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Publish</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent initial-focus="[data-autofocus]">
          <div class="grid gap-1.5">
            <PopoverTitle>Publish changes?</PopoverTitle>
            <PopoverDescription>
              Focus starts on Publish, not Cancel.
            </PopoverDescription>
          </div>
          <div class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" size="sm" data-autofocus>Publish</Button>
              </template>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Status</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent initial-focus="none" final-focus="none">
          <PopoverTitle>All systems normal</PopoverTitle>
          <PopoverDescription>Focus stays on the trigger.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Open on hover</h3>
    <div>
      <Popover open-on-hover :delay="200" :close-delay="150">
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="link" class="px-0">@kofi</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent arrow class="w-64">
          <div class="grid gap-1.5">
            <PopoverTitle>Kofi Mensah</PopoverTitle>
            <PopoverDescription>
              Engineering manager, platform team.
            </PopoverDescription>
          </div>
          <div class="flex justify-end">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" size="sm">Follow</Button>
              </template>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Controlled</h3>
    <div class="flex flex-wrap items-center gap-4">
      <div ref="statusControls">
        <Label class="flex items-center gap-2">
          <Checkbox
            :checked="isStatusOpen"
            @checked-change="(next: boolean) => (isStatusOpen = next)"
          />
          Open
        </Label>
      </div>
      <Popover v-model:open="isStatusOpen" @open-change="onStatusOpenChange">
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Set status</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent>
          <div class="grid gap-1.5">
            <PopoverTitle>Set a status</PopoverTitle>
            <PopoverDescription>
              Your team sees it next to your name.
            </PopoverDescription>
          </div>
          <Field>
            <FieldLabel>Status</FieldLabel>
            <Input default-value="In a meeting" />
          </Field>
          <div class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" size="sm">Save</Button>
              </template>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <p class="text-sm text-muted-foreground" aria-live="polite">
        Last change: {{ lastStatusChange }}
      </p>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Keep it open while editing
    </h3>
    <div>
      <Popover
        :open="isNoteOpen"
        :dismissible="note === ''"
        @update:open="onNoteOpenChange"
        @dismiss-attempt="isAskingToDiscard = true"
      >
        <PopoverTrigger>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Add note</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent>
          <div class="grid gap-1.5">
            <PopoverTitle>Add a note</PopoverTitle>
            <PopoverDescription>Only your team can see it.</PopoverDescription>
          </div>
          <Field>
            <FieldLabel>Note</FieldLabel>
            <Textarea
              :value="note"
              placeholder="Call the printer about the proofs."
              @input="onNoteInput"
            />
          </Field>
          <div
            v-if="isAskingToDiscard"
            role="alert"
            class="flex items-center justify-between gap-2"
          >
            Discard your note?
            <div class="flex gap-2">
              <Button variant="outline" size="sm" @click="keepEditingNote">
                Keep editing
              </Button>
              <Button variant="destructive" size="sm" @click="closeNote">
                Discard
              </Button>
            </div>
          </div>
          <div v-else class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <Button size="sm" @click="closeNote">Save</Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Keyboard shortcut</h3>
    <div>
      <Popover>
        <PopoverTrigger shortcut="mod+i">
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">
              Invite
              <PopoverShortcut />
            </Button>
          </template>
        </PopoverTrigger>
        <PopoverContent>
          <div class="grid gap-1.5">
            <PopoverTitle>Invite people</PopoverTitle>
            <PopoverDescription>
              They'll get an email with a link to join.
            </PopoverDescription>
          </div>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="wren@example.com" />
          </Field>
          <div class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" size="sm">Send invite</Button>
              </template>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">
      Triggers outside the popover
    </h3>
    <div>
      <ul class="max-w-md divide-y rounded-md border">
        <li
          v-for="member in members"
          :key="member.name"
          class="flex items-center gap-3 px-4 py-2 text-sm"
        >
          <span class="flex-1">{{ member.name }}</span>
          <span class="text-muted-foreground">{{ member.role }}</span>
          <PopoverTrigger
            :controller="memberPopover"
            :payload="member"
            :disabled="member.role === 'Owner'"
          >
            <template #render="{ props }">
              <Button
                v-bind="props"
                variant="ghost"
                size="sm"
                :aria-label="`Edit ${member.name}`"
              >
                Edit
              </Button>
            </template>
          </PopoverTrigger>
        </li>
      </ul>
      <Popover
        :controller="memberPopover"
        @payload-change="onMemberPayloadChange"
      >
        <PopoverContent align="end" class="w-64">
          <div class="grid gap-1.5">
            <PopoverTitle>{{ editingMember?.name }}</PopoverTitle>
            <PopoverDescription>
              Roles decide what they can change.
            </PopoverDescription>
          </div>
          <SelectField
            v-model="editingRole"
            name="role"
            label="Role"
            :options="roleOptions"
          />
          <div class="flex justify-end gap-2">
            <PopoverClose>
              <template #render="{ props }">
                <Button v-bind="props" variant="outline" size="sm">
                  Cancel
                </Button>
              </template>
            </PopoverClose>
            <Button size="sm" @click="saveMemberRole">Save</Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Disabled trigger</h3>
    <div>
      <Popover>
        <PopoverTrigger disabled focusable-when-disabled>
          <template #render="{ props }">
            <Button v-bind="props" variant="outline">Archive</Button>
          </template>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Archive project</PopoverTitle>
        </PopoverContent>
      </Popover>
    </div>
  </section>
</template>

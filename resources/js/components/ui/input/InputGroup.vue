<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { InputGroup } from '@ui-sdk/vue/input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <InputGroup
    :class="
      cn(
        'group/input-group relative flex h-9 w-full min-w-0 items-center rounded-md border border-input shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30',
        '[&>[data-slot=input]]:h-full [&>[data-slot=input]]:flex-1 [&>[data-slot=input]]:rounded-none [&>[data-slot=input]]:border-0 [&>[data-slot=input]]:bg-transparent [&>[data-slot=input]]:shadow-none [&>[data-slot=input]]:focus-visible:ring-0 dark:[&>[data-slot=input]]:bg-transparent',
        'has-[>[data-align=inline-end]]:[&>[data-slot=input]]:pr-2 has-[>[data-align=inline-start]]:[&>[data-slot=input]]:pl-2',
        'has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>[data-slot=input]]:pb-3',
        'has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>[data-slot=input]]:pt-3',
        'has-[>[data-slot=input]:focus-visible]:border-ring has-[>[data-slot=input]:focus-visible]:ring-3 has-[>[data-slot=input]:focus-visible]:ring-ring/50',
        'has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40',
        props.class,
      )
    "
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </InputGroup>
</template>

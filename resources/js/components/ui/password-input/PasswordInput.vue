<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PasswordInput } from '@ui-sdk/vue/password-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <PasswordInput
    :class="
      cn(
        'group/password-input relative flex h-9 w-full min-w-0 items-center rounded-md border border-input shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30',
        'has-[[data-slot=password-input-control]:focus-visible]:border-ring has-[[data-slot=password-input-control]:focus-visible]:ring-3 has-[[data-slot=password-input-control]:focus-visible]:ring-ring/50',
        'has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40',
        'data-disabled:cursor-not-allowed data-disabled:opacity-50',
        props.class,
      )
    "
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </PasswordInput>
</template>

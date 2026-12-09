<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { PasswordInputControl } from '@ui-sdk/vue/password-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <PasswordInputControl
    :class="
      cn(
        'h-full w-full min-w-0 flex-1 rounded-md bg-transparent px-3 py-1 text-base outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed md:text-sm',
        props.class,
      )
    "
  />
</template>

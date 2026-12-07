<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Switch, SwitchThumb } from '@ui-sdk/vue/switch';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <Switch
    :class="
      cn(
        'peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent bg-input shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-checked:bg-primary dark:bg-input/80 dark:aria-invalid:ring-destructive/40 dark:data-checked:bg-primary',
        props.class,
      )
    "
  >
    <template #default="{ state }">
      <SwitchThumb
        class="pointer-events-none block size-4 translate-x-0 rounded-full bg-background ring-0 transition-transform data-checked:translate-x-[calc(100%-2px)] dark:bg-foreground dark:data-checked:bg-primary-foreground"
      >
        <slot name="thumb" :state="state" />
      </SwitchThumb>
    </template>
  </Switch>
</template>

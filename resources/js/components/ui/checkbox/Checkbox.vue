<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Check } from '@lucide/vue';
import { Checkbox, CheckboxIndicator } from '@ui-sdk/vue/checkbox';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <Checkbox
    :class="
      cn(
        'peer size-4 shrink-0 rounded-[4px] border border-input shadow-xs transition-shadow outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:aria-invalid:ring-destructive/40',
        props.class,
      )
    "
  >
    <template #default="{ state }">
      <CheckboxIndicator
        class="grid place-content-center text-current transition-none"
      >
        <slot :state="state">
          <Check class="size-3.5" />
        </slot>
      </CheckboxIndicator>
    </template>
  </Checkbox>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { EyeIcon, EyeOffIcon } from '@lucide/vue';
import { PasswordInputToggle } from '@ui-sdk/vue/password-input';
import { cn } from 'cn';

const { ariaLabel = 'Show password', class: className } = defineProps<{
  /** Names what the toggle does. It stays the same while `aria-pressed` reports whether the password is shown. */
  ariaLabel?: string;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <PasswordInputToggle
    v-slot="{ state }"
    :aria-label="ariaLabel"
    :class="
      cn(
        'me-1.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none [&_svg]:size-4',
        className,
      )
    "
  >
    <slot :state="state">
      <EyeOffIcon v-if="state.visible" aria-hidden="true" />
      <EyeIcon v-else aria-hidden="true" />
    </slot>
  </PasswordInputToggle>
</template>

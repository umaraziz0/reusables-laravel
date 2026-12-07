<script setup lang="ts">
import type { ButtonVariants } from '.';
import type { HTMLAttributes } from 'vue';

import { Button } from '@ui-sdk/vue/button';
import { cn } from 'cn';

import { buttonVariants } from '.';

const props = defineProps<{
  variant?: ButtonVariants['variant'];
  size?: ButtonVariants['size'];
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <Button
    :data-variant="variant"
    :data-size="size"
    :class="cn(buttonVariants({ variant, size }), props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Button>
</template>

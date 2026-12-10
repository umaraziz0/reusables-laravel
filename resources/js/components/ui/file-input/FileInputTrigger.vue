<script setup lang="ts">
import type { ButtonVariants } from '@/components/ui/button';
import type { HTMLAttributes } from 'vue';

import { FileInputTrigger } from '@ui-sdk/vue/file-input';
import { cn } from 'cn';

import { buttonVariants } from '@/components/ui/button';

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariants['variant'];
    size?: ButtonVariants['size'];
    class?: HTMLAttributes['class'];
  }>(),
  { variant: 'outline', size: 'default' },
);
</script>

<template>
  <FileInputTrigger
    :class="
      cn(
        'w-fit text-foreground',
        buttonVariants({ variant: props.variant, size: props.size }),
        'cursor-pointer data-invalid:border-destructive data-invalid:ring-destructive/20 dark:data-invalid:border-destructive dark:data-invalid:ring-destructive/40',
        props.class,
      )
    "
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </FileInputTrigger>
</template>

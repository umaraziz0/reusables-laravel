<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FieldDescription } from '@ui-sdk/vue/field';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FieldDescription
    :class="
      cn(
        'text-sm leading-normal font-normal text-muted-foreground group-data-[orientation=horizontal]/field:text-balance',
        'last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5',
        '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </FieldDescription>
</template>

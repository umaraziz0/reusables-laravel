<script setup lang="ts">
import type { ValidityKey } from '@ui-sdk/core/field';
import type { HTMLAttributes } from 'vue';

import { FieldError } from '@ui-sdk/vue/field';
import { cn } from 'cn';

const props = withDefaults(
  defineProps<{
    match?: boolean | ValidityKey;
    class?: HTMLAttributes['class'];
  }>(),
  { match: undefined },
);
</script>

<template>
  <FieldError
    :match="match"
    :class="cn('text-sm font-normal text-destructive', props.class)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </FieldError>
</template>

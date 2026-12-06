<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FieldSet } from '@ui-sdk/vue/field';
import { cn } from 'cn';

const props = defineProps<{
  disabled?: boolean;
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <FieldSet
    :disabled="disabled"
    :class="
      cn(
        'flex flex-col gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </FieldSet>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { FieldGroup } from '@ui-sdk/vue/field';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <FieldGroup
    :class="
      cn(
        'group/field-group @container/field-group flex w-full flex-col gap-7 [&>[data-slot=field-group]]:gap-4',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </FieldGroup>
</template>

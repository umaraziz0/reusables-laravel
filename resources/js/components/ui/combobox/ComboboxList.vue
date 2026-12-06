<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ComboboxList } from '@ui-sdk/vue/combobox';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
}>();
</script>

<template>
  <ComboboxList
    data-slot="combobox-list"
    :class="
      cn(
        'max-h-[min(300px,var(--list-height))] scroll-py-1 overflow-x-hidden overflow-y-auto p-1',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </ComboboxList>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NumberInput } from '@ui-sdk/vue/number-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NumberInput
    :class="
      cn('group/number-input flex w-full min-w-0 flex-col gap-3', props.class)
    "
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </NumberInput>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NumberInputScrubArea } from '@ui-sdk/vue/number-input';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NumberInputScrubArea
    :class="
      cn(
        'flex w-fit cursor-ew-resize touch-none items-center gap-2 select-none data-disabled:cursor-not-allowed data-readonly:cursor-default data-[orientation=vertical]:cursor-ns-resize [&_[data-slot=field-label]]:cursor-[inherit]',
        props.class,
      )
    "
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </NumberInputScrubArea>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { DrawerContent } from '@ui-sdk/vue/drawer';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <DrawerContent
    :class="
      cn(
        'flex flex-col gap-4 bg-background shadow-lg data-[side=bottom]:h-auto data-[side=bottom]:w-full data-[side=bottom]:border-t data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:h-auto data-[side=top]:w-full data-[side=top]:border-b sm:data-[side=left]:max-w-sm sm:data-[side=right]:max-w-sm',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </DrawerContent>
</template>

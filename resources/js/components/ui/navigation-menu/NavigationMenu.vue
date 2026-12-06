<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NavigationMenu } from '@ui-sdk/vue/navigation-menu';

import { cn } from '@/lib/utils';

import NavigationMenuViewport from './NavigationMenuViewport.vue';

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class'];
    viewport?: boolean;
  }>(),
  {
    viewport: true,
  },
);
</script>

<template>
  <NavigationMenu
    v-slot="slotProps"
    :data-viewport="viewport"
    :class="
      cn(
        'group/navigation-menu relative flex max-w-max flex-1 items-center justify-center',
        props.class,
      )
    "
  >
    <slot v-bind="slotProps" />
    <NavigationMenuViewport v-if="viewport" />
  </NavigationMenu>
</template>

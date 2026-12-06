<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { ChevronDown } from '@lucide/vue';
import { NavigationMenuTrigger } from '@ui-sdk/vue/navigation-menu';

import { cn } from '@/lib/utils';

import { navigationMenuTriggerStyle } from '.';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NavigationMenuTrigger
    :class="cn(navigationMenuTriggerStyle(), 'group', props.class)"
  >
    <slot />
    <ChevronDown
      class="relative top-[1px] ml-1 size-3 transition duration-300 group-data-open:rotate-180"
      aria-hidden="true"
    />
  </NavigationMenuTrigger>
</template>

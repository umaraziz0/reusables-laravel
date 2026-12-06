<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NavigationMenuList } from '@ui-sdk/vue/navigation-menu';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NavigationMenuList
    :class="
      cn(
        'group flex flex-1 list-none items-center justify-center gap-1',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </NavigationMenuList>
</template>

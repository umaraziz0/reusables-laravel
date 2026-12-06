<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NavigationMenuLink } from '@ui-sdk/vue/navigation-menu';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NavigationMenuLink
    :class="
      cn(
        'flex flex-col gap-1 rounded-sm p-2 text-sm ring-ring/10 outline-ring/50 transition-[color,box-shadow] hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-4 focus-visible:outline-1 data-current:bg-accent/50 data-current:text-accent-foreground data-current:hover:bg-accent data-current:focus:bg-accent dark:ring-ring/20 dark:outline-ring/40 [&_svg:not([class*=\'size-\'])]:size-4 [&_svg:not([class*=\'text-\'])]:text-muted-foreground',
        props.class,
      )
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </NavigationMenuLink>
</template>

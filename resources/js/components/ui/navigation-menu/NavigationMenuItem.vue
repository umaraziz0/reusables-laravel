<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { NavigationMenuItem } from '@ui-sdk/vue/navigation-menu';

import { cn } from '@/lib/utils';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <NavigationMenuItem :class="cn('relative', props.class)">
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </NavigationMenuItem>
</template>

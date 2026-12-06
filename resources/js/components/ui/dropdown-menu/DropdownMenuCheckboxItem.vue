<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Check } from '@lucide/vue';
import { MenuCheckboxItem, MenuItemIndicator } from '@ui-sdk/vue/menu';

import { cn } from '@/lib/utils';

const props = defineProps<{ value: string; class?: HTMLAttributes['class'] }>();
</script>

<template>
  <MenuCheckboxItem
    :value="value"
    :class="
      cn(
        'relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
        props.class,
      )
    "
  >
    <span
      class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"
    >
      <MenuItemIndicator>
        <slot name="indicator-icon">
          <Check class="size-4" />
        </slot>
      </MenuItemIndicator>
    </span>
    <slot />
  </MenuCheckboxItem>
</template>

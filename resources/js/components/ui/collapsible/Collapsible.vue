<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Collapsible } from '@ui-sdk/vue/collapsible';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <Collapsible
    :class="
      cn('overflow-hidden rounded-lg border border-border bg-card', props.class)
    "
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Collapsible>
</template>

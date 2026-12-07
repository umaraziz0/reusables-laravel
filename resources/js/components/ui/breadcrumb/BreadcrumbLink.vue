<script lang="ts" setup>
import type { HTMLAttributes } from 'vue';

import { Link } from '@inertiajs/vue3';
import { cn } from 'cn';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <Link
    data-slot="breadcrumb-link"
    :class="cn('transition-colors hover:text-foreground', props.class)"
  >
    <slot />
  </Link>
</template>

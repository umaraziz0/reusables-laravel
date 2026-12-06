<script setup lang="ts">
import { FieldDescription, FieldError } from '@/components/ui/field';

// --- Props --- //

defineProps<{
  /** The control's id. The description and error take `${id}-description` and `${id}-error`. */
  id: string;
  description?: string;
  error?: string;
}>();
</script>

<template>
  <FieldError v-if="error" :id="`${id}-error`" role="alert" match>
    {{ error }}
  </FieldError>

  <FieldDescription
    v-else-if="description || $slots.default"
    :id="`${id}-description`"
  >
    <slot>{{ description }}</slot>
  </FieldDescription>
</template>

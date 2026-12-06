<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Textarea } from '@ui-sdk/vue/textarea';
import { cn } from 'cn';

const props = defineProps<{
  class?: HTMLAttributes['class'];
  defaultValue?: string | number;
  modelValue?: string | number;
}>();

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string | number): void;
}>();
</script>

<template>
  <Textarea
    :value="
      props.modelValue === undefined ? undefined : String(props.modelValue)
    "
    :default-value="
      props.defaultValue === undefined ? undefined : String(props.defaultValue)
    "
    :class="
      cn(
        'flex field-sizing-content min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:ring-destructive/40',
        props.class,
      )
    "
    @value-change="(value: string) => emits('update:modelValue', value)"
  />
</template>

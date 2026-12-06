<script setup lang="ts">
import { Combobox } from '@ui-sdk/vue/combobox';

defineProps<{
  modelValue?: unknown;
  query?: string;
}>();

const emits = defineEmits<{
  'update:modelValue': [value: unknown];
  'update:query': [query: string];
}>();
</script>

<template>
  <Combobox
    :value="modelValue"
    :query="query"
    @value-change="(value: unknown) => emits('update:modelValue', value)"
    @query-change="(query: string) => emits('update:query', query)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Combobox>
</template>

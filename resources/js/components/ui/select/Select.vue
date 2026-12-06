<script setup lang="ts">
import { Select } from '@ui-sdk/vue/select';

defineProps<{
  modelValue?: unknown;
}>();

const emits = defineEmits<{
  'update:modelValue': [value: unknown];
}>();
</script>

<template>
  <Select
    :value="modelValue"
    @value-change="(value: unknown) => emits('update:modelValue', value)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Select>
</template>

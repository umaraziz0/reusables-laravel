<script setup lang="ts">
import { Accordion } from '@ui-sdk/vue/accordion';

defineProps<{
  modelValue?: Array<string>;
}>();

const emits = defineEmits<{
  'update:modelValue': [value: Array<string>];
}>();
</script>

<template>
  <Accordion
    data-slot="accordion"
    :value="modelValue"
    @value-change="(value: Array<string>) => emits('update:modelValue', value)"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </Accordion>
</template>

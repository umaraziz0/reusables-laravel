<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Switch, SwitchThumb } from '@ui-sdk/vue/switch';
import { cn } from 'cn';

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    defaultValue?: boolean;
    class?: HTMLAttributes['class'];
  }>(),
  {
    modelValue: undefined,
    defaultValue: undefined,
  },
);

const emits = defineEmits<{
  'update:modelValue': [value: boolean];
}>();
</script>

<template>
  <Switch
    :checked="modelValue"
    :default-checked="defaultValue"
    :class="
      cn(
        'peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent bg-input shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/80 dark:aria-invalid:ring-destructive/40 data-checked:bg-primary dark:data-checked:bg-primary',
        props.class,
      )
    "
    @checked-change="(value: boolean) => emits('update:modelValue', value)"
  >
    <template #default="{ state }">
      <SwitchThumb
        class="pointer-events-none block size-4 translate-x-0 rounded-full bg-background ring-0 transition-transform dark:bg-foreground data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground"
      >
        <slot name="thumb" :state="state" />
      </SwitchThumb>
    </template>
  </Switch>
</template>

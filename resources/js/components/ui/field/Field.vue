<script setup lang="ts">
import type { FieldVariants } from '.';
import type { HTMLAttributes } from 'vue';

import { Field } from '@ui-sdk/vue/field';
import { cn } from 'cn';

import { fieldVariants } from '.';

const props = withDefaults(
  defineProps<{
    name?: string;
    disabled?: boolean;
    invalid?: boolean;
    orientation?: FieldVariants['orientation'];
    class?: HTMLAttributes['class'];
  }>(),
  { invalid: undefined },
);
</script>

<template>
  <Field
    :name="name"
    :disabled="disabled"
    :invalid="invalid"
    :data-orientation="orientation"
    :class="cn(fieldVariants({ orientation }), props.class)"
  >
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </Field>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';

import { Monitor, Moon, Sun } from '@lucide/vue';

import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/ui/segmented-control';
import { useAppearance } from '@/composables/useAppearance';

defineProps<{
  labelClass?: HTMLAttributes['class'];
}>();

const { appearance, updateAppearance } = useAppearance();

const options = [
  { value: 'light', Icon: Sun, label: 'Light' },
  { value: 'dark', Icon: Moon, label: 'Dark' },
  { value: 'system', Icon: Monitor, label: 'System' },
] as const;

const selectAppearance = (value: string | null): void => {
  const option = options.find((candidate) => candidate.value === value);

  if (option) {
    updateAppearance(option.value);
  }
};
</script>

<template>
  <SegmentedControl
    aria-label="Appearance"
    :value="appearance"
    @value-change="selectAppearance"
  >
    <SegmentedControlItem
      v-for="{ value, Icon, label } in options"
      :key="value"
      :value="value"
    >
      <component :is="Icon" />
      <span :class="labelClass">{{ label }}</span>
    </SegmentedControlItem>
  </SegmentedControl>
</template>

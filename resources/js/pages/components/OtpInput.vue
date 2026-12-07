<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { ref } from 'vue';

import Heading from '@/components/Heading.vue';
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from '@/components/ui/otp-input';
import ComponentsLayout from '@/layouts/components/ComponentsLayout.vue';
import { otpInput } from '@/routes/components';

defineOptions({
  layout: [
    ComponentsLayout,
    {
      breadcrumbs: [
        {
          title: 'OTP Input',
          href: otpInput().url,
        },
      ],
    },
  ],
});

// --- State --- //

const code = ref('');
</script>

<template>
  <Head title="OTP Input" />

  <Heading
    title="OTP Input"
    description="Separate boxes for typing a one-time code"
  />

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">Six digits</h3>
    <OTPInput v-model:value="code" :max-length="6" aria-label="One-time code">
      <OTPInputGroup>
        <OTPInputSlot v-for="index in 6" :key="index" :index="index - 1" />
      </OTPInputGroup>
    </OTPInput>
    <p class="text-sm text-muted-foreground">
      Value: <span class="font-mono">{{ code || '(empty)' }}</span>
    </p>
  </section>

  <section class="space-y-4">
    <h3 class="text-sm font-medium text-muted-foreground">With separator</h3>
    <OTPInput :max-length="6" aria-label="Grouped one-time code">
      <OTPInputGroup>
        <OTPInputSlot v-for="index in 3" :key="index" :index="index - 1" />
      </OTPInputGroup>
      <OTPInputSeparator />
      <OTPInputGroup>
        <OTPInputSlot v-for="index in 3" :key="index" :index="index + 2" />
      </OTPInputGroup>
    </OTPInput>
  </section>
</template>

<script setup lang="ts">
import { MinusIcon } from '@lucide/vue';
import { OTPInputSeparator } from '@ui-sdk/vue/otp-input';
</script>

<template>
  <OTPInputSeparator>
    <slot>
      <MinusIcon aria-hidden="true" />
    </slot>
  </OTPInputSeparator>
</template>

<script setup lang="ts">
import { Form } from '@inertiajs/vue3';
import { ShieldCheck } from '@lucide/vue';
import { onUnmounted, ref, watch } from 'vue';

import Heading from '@/components/Heading.vue';
import TwoFactorRecoveryCodes from '@/components/TwoFactorRecoveryCodes.vue';
import TwoFactorSetupModal from '@/components/TwoFactorSetupModal.vue';
import { Button } from '@/components/ui/button';
import { useTwoFactorAuth } from '@/composables/useTwoFactorAuth';
import { disable, enable } from '@/routes/two-factor';

export type Props = {
  canManageTwoFactor?: boolean;
  requiresConfirmation?: boolean;
  twoFactorEnabled?: boolean;
  /** The account has a setup secret that no code has confirmed yet. */
  twoFactorSetupBegun?: boolean;
};

const props = withDefaults(defineProps<Props>(), {
  canManageTwoFactor: false,
  requiresConfirmation: false,
  twoFactorEnabled: false,
  twoFactorSetupBegun: false,
});

const { hasSetupData, clearTwoFactorAuthData } = useTwoFactorAuth();

const showSetupModal = ref<boolean>(false);

// The QR code, setup key and recovery codes on this page belong to the state they were loaded in. The
// server also drops an unfinished setup by itself, on any later load of this page.
watch(
  () => [props.twoFactorEnabled, props.twoFactorSetupBegun],
  () => clearTwoFactorAuthData(),
);

onUnmounted(() => clearTwoFactorAuthData());
</script>

<template>
  <div v-if="canManageTwoFactor" class="space-y-6">
    <Heading
      variant="small"
      title="Two-factor authentication"
      description="Manage your two-factor authentication settings"
    />

    <div
      v-if="!twoFactorEnabled"
      class="flex flex-col items-start justify-start space-y-4"
    >
      <p class="text-sm text-muted-foreground">
        When you enable two-factor authentication, you will be prompted for a
        secure pin during login. This pin can be retrieved from a TOTP-supported
        application on your phone.
      </p>

      <div>
        <Button v-if="hasSetupData" @click="showSetupModal = true">
          <ShieldCheck />Continue setup
        </Button>
        <Form
          v-else
          v-bind="enable.form()"
          @success="showSetupModal = true"
          v-slot="{ processing }"
        >
          <Button type="submit" :disabled="processing"> Enable 2FA </Button>
        </Form>
      </div>
    </div>

    <div v-else class="flex flex-col items-start justify-start space-y-4">
      <p class="text-sm text-muted-foreground">
        You will be prompted for a secure, random pin during login, which you
        can retrieve from the TOTP-supported application on your phone.
      </p>

      <div class="relative inline">
        <Form v-bind="disable.form()" v-slot="{ processing }">
          <Button variant="destructive" type="submit" :disabled="processing">
            Disable 2FA
          </Button>
        </Form>
      </div>

      <TwoFactorRecoveryCodes />
    </div>

    <div>
      <TwoFactorSetupModal
        v-model:is-open="showSetupModal"
        :requires-confirmation="requiresConfirmation"
        :two-factor-enabled="twoFactorEnabled"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Form } from '@inertiajs/vue3';
import { X } from '@lucide/vue';
import { useTemplateRef } from 'vue';

import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import Heading from '@/components/Heading.vue';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const passwordInput = useTemplateRef('passwordInput');
</script>

<template>
  <div class="space-y-6">
    <Heading
      variant="small"
      title="Delete account"
      description="Delete your account and all of its resources"
    />
    <div
      class="space-y-4 rounded-lg border border-red-100 bg-red-50 p-4 dark:border-red-200/10 dark:bg-red-700/10"
    >
      <div class="relative space-y-0.5 text-red-600 dark:text-red-100">
        <p class="font-medium">Warning</p>
        <p class="text-sm">
          Please proceed with caution, this cannot be undone.
        </p>
      </div>
      <div>
        <Dialog>
          <DialogTrigger>
            <template #render="{ props }">
              <Button
                v-bind="props"
                variant="destructive"
                data-test="delete-user-button"
                >Delete account</Button
              >
            </template>
          </DialogTrigger>
          <DialogBackdrop />
          <DialogContent>
            <Form
              v-bind="ProfileController.destroy.form()"
              reset-on-success
              @error="() => passwordInput?.focus()"
              :options="{
                preserveScroll: true,
              }"
              class="space-y-6"
              v-slot="{ errors, processing, reset, clearErrors }"
            >
              <div class="flex flex-col gap-3 text-center sm:text-left">
                <DialogTitle
                  >Are you sure you want to delete your account?</DialogTitle
                >
                <DialogDescription>
                  Once your account is deleted, all of its resources and data
                  will also be permanently deleted. Please enter your password
                  to confirm you would like to permanently delete your account.
                </DialogDescription>
              </div>

              <div class="grid gap-2">
                <Label for="password" class="sr-only">Password</Label>
                <PasswordInput
                  id="password"
                  name="password"
                  ref="passwordInput"
                  placeholder="Password"
                />
                <InputError :message="errors.password" />
              </div>

              <div
                class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"
              >
                <DialogClose>
                  <template #render="{ props }">
                    <Button
                      v-bind="props"
                      variant="secondary"
                      @click="
                        () => {
                          clearErrors();
                          reset();
                        }
                      "
                    >
                      Cancel
                    </Button>
                  </template>
                </DialogClose>

                <Button
                  type="submit"
                  variant="destructive"
                  :disabled="processing"
                  data-test="confirm-delete-user-button"
                >
                  Delete account
                </Button>
              </div>
            </Form>

            <DialogClose
              aria-label="Close"
              class="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden [&_svg]:size-4"
            >
              <X aria-hidden="true" />
            </DialogClose>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  </div>
</template>

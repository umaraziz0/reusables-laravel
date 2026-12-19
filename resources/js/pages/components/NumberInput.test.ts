import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';
import { defineComponent, h } from 'vue';

import NumberInput from './NumberInput.vue';
import { mountPreviewPage, queryOrFail } from './testing';

enableAutoUnmount(afterEach);

/**
 * Inertia's form needs a booted app. The server-validated booking form is
 * covered by a Pest browser test; this stub only renders its fields.
 */
const FormStub = defineComponent({
  name: 'FormStub',
  setup:
    (_props, { slots }) =>
    () =>
      h('form', slots.default?.({ errors: {}, processing: false })),
});

describe('NumberInput preview', () => {
  it('submitting an empty required number input shows the field error', async () => {
    mountPreviewPage(NumberInput, { Form: FormStub });

    const ageForm = page.elementLocator(queryOrFail('[data-test="age-form"]'));
    const continueButton = ageForm.getByRole('button', { name: 'Continue' });

    const ageControl = queryOrFail(
      '[data-test="age"] [data-slot="number-input-control"]',
    );

    await continueButton.click();

    await expect.element(page.getByText('Enter your age.')).toBeVisible();

    expect(ageControl.getAttribute('aria-invalid')).toBe('true');

    await userEvent.fill(ageControl, '30');

    await continueButton.click();

    await expect
      .element(page.getByText('Enter your age.'))
      .not.toBeInTheDocument();

    await expect.element(page.getByText('Age 30 accepted.')).toBeVisible();
  });
});

import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';

import DatePickerField from './DatePickerField.vue';

/**
 * Mounts the field inside a form, where its hidden control submits the value.
 */
function mountInForm(fieldAttributes: string) {
  return mount({
    components: { DatePickerField },
    template: `
      <form>
        <DatePickerField
          label="Due date"
          name="due_date"
          model-value="2026-10-16"
          ${fieldAttributes}
        />
      </form>
    `,
  });
}

function submittedDueDate(wrapper: ReturnType<typeof mountInForm>) {
  return new FormData(wrapper.get<HTMLFormElement>('form').element).get(
    'due_date',
  );
}

describe('DatePickerField', () => {
  it('links the label to the input using the name when no id is given', async () => {
    const wrapper = mount(DatePickerField, {
      props: { label: 'Due date', name: 'due_date' },
    });

    await settle();

    expect(
      wrapper.get('input[data-slot="date-picker-input"]').attributes('id'),
    ).toBe('due_date');

    expect(wrapper.get('label').attributes('for')).toBe('due_date');
  });

  it('masks typed text to DD/MM/YYYY and emits it as an ISO date once committed', async () => {
    const wrapper = mount(DatePickerField, {
      props: { label: 'Due date', name: 'due_date' },
    });

    await settle();

    const input = wrapper.get<HTMLInputElement>(
      'input[data-slot="date-picker-input"]',
    );

    await input.setValue('16a10-2026x');

    expect(input.element.value).toBe('16/10/2026');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    await input.trigger('focusout');

    await settle();

    expect(wrapper.emitted('update:modelValue')).toEqual([['2026-10-16']]);
  });

  it('describes the input with the error and marks it invalid', async () => {
    const wrapper = mount(DatePickerField, {
      props: {
        label: 'Due date',
        name: 'due_date',
        description: 'When the invoice is due.',
        error: 'Choose a due date.',
      },
    });

    await settle();

    const input = wrapper.get('input[data-slot="date-picker-input"]');

    expect(input.attributes('aria-describedby')).toBe('due_date-error');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(wrapper.get('#due_date-error').text()).toBe('Choose a due date.');
    expect(wrapper.attributes('data-invalid')).toBe('');
  });

  it('submits the ISO date with the form under its name and marks it required', async () => {
    const wrapper = mountInForm('required');

    await settle();

    expect(submittedDueDate(wrapper)).toBe('2026-10-16');

    expect(
      wrapper.get('input[data-slot="date-picker-input"]').attributes(),
    ).toHaveProperty('required');
  });

  it('disables the input and leaves the date out of the submission', async () => {
    const wrapper = mountInForm('disabled');

    await settle();

    expect(
      wrapper.get('input[data-slot="date-picker-input"]').attributes(),
    ).toHaveProperty('disabled');

    expect(submittedDueDate(wrapper)).toBeNull();
  });
});

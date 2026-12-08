import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';

import DateRangePickerField from './DateRangePickerField.vue';

interface StayFieldProps {
  error?: string;
}

function mountStayField(props: StayFieldProps = {}) {
  return mount(DateRangePickerField, {
    props: { label: 'Stay', name: 'stay', ...props },
  });
}

async function commit(
  wrapper: ReturnType<typeof mountStayField>,
  selector: string,
  text: string,
): Promise<void> {
  const input = wrapper.get(selector);

  await input.setValue(text);

  await input.trigger('focusout');

  await settle();
}

function mountInForm(fieldAttributes: string) {
  return mount({
    components: { DateRangePickerField },
    setup: () => ({ stay: ['2026-10-16', '2026-10-20'] }),
    template: `
      <form>
        <DateRangePickerField
          label="Stay"
          name="stay"
          :model-value="stay"
          ${fieldAttributes}
        />
      </form>
    `,
  });
}

function formData(wrapper: ReturnType<typeof mountInForm>): FormData {
  return new FormData(wrapper.get<HTMLFormElement>('form').element);
}

describe('DateRangePickerField', () => {
  it('emits the range through v-model only once both ends are dates', async () => {
    const wrapper = mountStayField();

    await settle();

    await commit(wrapper, '#stay', '16102026');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    await commit(wrapper, '#stay-end', '20102026');

    expect(wrapper.emitted('update:modelValue')).toEqual([
      [['2026-10-16', '2026-10-20']],
    ]);
  });

  it('submits both ends under the name by default', async () => {
    const wrapper = mountInForm('');

    await settle();

    expect(formData(wrapper).getAll('stay')).toEqual([
      '2026-10-16',
      '2026-10-20',
    ]);
  });

  it('submits each end under its own name when given', async () => {
    const wrapper = mountInForm('start-name="check_in" end-name="check_out"');

    await settle();

    const data = formData(wrapper);

    expect(data.get('check_in')).toBe('2026-10-16');
    expect(data.get('check_out')).toBe('2026-10-20');
  });

  it('labels the start input and names the end input after the label', async () => {
    const wrapper = mountStayField();

    await settle();

    expect(wrapper.get('label').attributes('for')).toBe('stay');
    expect(wrapper.get('#stay-end').attributes('aria-label')).toBe('Stay end');
  });

  it('describes both inputs with the error and marks both invalid', async () => {
    const wrapper = mountStayField({ error: 'Choose your dates.' });

    await settle();

    expect(wrapper.get('#stay').attributes('aria-describedby')).toBe(
      'stay-error',
    );

    expect(wrapper.get('#stay-end').attributes('aria-describedby')).toBe(
      'stay-error',
    );

    expect(wrapper.get('#stay').attributes('aria-invalid')).toBe('true');

    expect(wrapper.get('#stay-end').attributes('aria-invalid')).toBe('true');

    expect(wrapper.get('#stay-error').text()).toBe('Choose your dates.');
  });
});

import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import { h, ref, shallowRef } from 'vue';

import { pickFiles } from '@/components/ui/file-input/testing';

import FileField from './FileField.vue';

interface FileFieldProps {
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  accept?: string | Array<string>;
  maxSize?: number;
}

const pdf = new File(['%PDF'], 'resume.pdf', { type: 'application/pdf' });

const coverLetter = new File(['%PDF'], 'cover-letter.pdf', {
  type: 'application/pdf',
});

const image = new File(['png'], 'avatar.png', { type: 'image/png' });

const mountFileField = (
  props: FileFieldProps = {},
  initial: File | null = null,
) => {
  const file = shallowRef<File | null>(initial);

  const wrapper = mount(
    () =>
      h(FileField, {
        label: 'Resume',
        name: 'resume',
        modelValue: file.value,
        'onUpdate:modelValue': (value: File | null) => {
          file.value = value;
        },
        ...props,
      }),
    { attachTo: document.body },
  );

  return { wrapper, file };
};

describe('FileField', () => {
  it('shows the picked file and binds it with v-model', async () => {
    const { wrapper, file } = mountFileField();

    await settle();

    expect(wrapper.text()).toContain('No file chosen');

    await pickFiles(wrapper.element, [pdf]);

    expect(file.value).toBe(pdf);
    expect(wrapper.get('[role="listitem"]').text()).toContain('resume.pdf');
    expect(wrapper.text()).not.toContain('No file chosen');

    wrapper.unmount();
  });

  it('replaces the chosen file with a new pick', async () => {
    const { wrapper, file } = mountFileField({}, pdf);

    await settle();

    await pickFiles(wrapper.element, [coverLetter]);

    expect(file.value).toBe(coverLetter);
    expect(wrapper.findAll('[role="listitem"]')).toHaveLength(1);

    expect(wrapper.get('[role="listitem"]').text()).toContain(
      'cover-letter.pdf',
    );

    wrapper.unmount();
  });

  it('clears the selection with the remove button', async () => {
    const { wrapper, file } = mountFileField({}, pdf);

    await settle();

    await wrapper.get('[aria-label="Remove resume.pdf"]').trigger('click');

    await settle();

    expect(file.value).toBeNull();
    expect(wrapper.find('[role="listitem"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('No file chosen');

    wrapper.unmount();
  });

  it('links the label and error to the button', async () => {
    const { wrapper } = mountFileField({
      description: 'A PDF up to 2 MB.',
      error: 'The resume field is required.',
    });

    await settle();

    const trigger = wrapper.get('[data-slot="file-input-trigger"]');

    expect(trigger.attributes('id')).toBe('resume');

    expect(trigger.attributes('aria-labelledby')).toContain(
      wrapper.get('label').attributes('id'),
    );

    expect(trigger.attributes('aria-describedby')).toBe('resume-error');
    expect(trigger.attributes('aria-invalid')).toBe('true');

    expect(wrapper.get('[role="alert"]').text()).toBe(
      'The resume field is required.',
    );

    expect(wrapper.text()).not.toContain('A PDF up to 2 MB.');

    wrapper.unmount();
  });

  it('explains a rejected file and keeps the chosen one', async () => {
    const { wrapper, file } = mountFileField(
      { accept: '.pdf', maxSize: 2_000_000 },
      pdf,
    );

    await settle();

    await pickFiles(wrapper.element, [image]);

    expect(file.value).toBe(pdf);

    expect(wrapper.get('[role="alert"]').text()).toBe(
      "This file type isn't accepted.",
    );

    const tooLarge = new File(['x'.repeat(3_000_000)], 'big.pdf', {
      type: 'application/pdf',
    });

    await pickFiles(wrapper.element, [tooLarge]);

    expect(file.value).toBe(pdf);

    expect(wrapper.get('[role="alert"]').text()).toBe(
      'The file must be 2 MB or smaller.',
    );

    expect(
      wrapper
        .get('[data-slot="file-input-trigger"]')
        .attributes('aria-invalid'),
    ).toBe('true');

    await pickFiles(wrapper.element, [coverLetter]);

    expect(file.value).toBe(coverLetter);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);

    wrapper.unmount();
  });

  it('links the description to the button without an error', async () => {
    const { wrapper } = mountFileField({ description: 'A PDF up to 2 MB.' });

    await settle();

    const trigger = wrapper.get('[data-slot="file-input-trigger"]');

    expect(trigger.attributes('aria-describedby')).toBe('resume-description');
    expect(trigger.attributes('aria-invalid')).toBe('false');
    expect(wrapper.get('#resume-description').text()).toBe('A PDF up to 2 MB.');

    wrapper.unmount();
  });

  it('drops a rejection hidden behind a server error once that error changes', async () => {
    const error = ref<string | undefined>('The resume failed to upload.');

    const wrapper = mount(
      () =>
        h(FileField, {
          label: 'Resume',
          name: 'resume',
          accept: '.pdf',
          error: error.value,
        }),
      { attachTo: document.body },
    );

    await settle();

    await pickFiles(wrapper.element, [image]);

    error.value = undefined;

    await settle();

    expect(wrapper.find('[role="alert"]').exists()).toBe(false);

    wrapper.unmount();
  });

  it('drops a rejection message when the parent changes the file', async () => {
    const { wrapper, file } = mountFileField({ accept: '.pdf' }, pdf);

    await settle();

    await pickFiles(wrapper.element, [image]);

    expect(wrapper.find('[role="alert"]').exists()).toBe(true);

    file.value = null;

    await settle();

    expect(wrapper.find('[role="alert"]').exists()).toBe(false);

    wrapper.unmount();
  });

  it('keeps the rejection message when one file of a selection is accepted', async () => {
    const { wrapper, file } = mountFileField({ accept: '.pdf' });

    await settle();

    await pickFiles(wrapper.element, [image, coverLetter]);

    expect(file.value).toBe(coverLetter);

    expect(wrapper.get('[role="alert"]').text()).toBe(
      "This file type isn't accepted.",
    );

    wrapper.unmount();
  });

  it('drops a rejection message when the parent later sets a file it first ignored', async () => {
    const file = shallowRef<File | null>(null);

    const wrapper = mount(
      () =>
        h(FileField, {
          label: 'Resume',
          name: 'resume',
          accept: '.pdf',
          modelValue: file.value,
          'onUpdate:modelValue': () => {},
        }),
      { attachTo: document.body },
    );

    await settle();

    await pickFiles(wrapper.element, [image, coverLetter]);

    expect(wrapper.find('[role="alert"]').exists()).toBe(true);

    file.value = coverLetter;

    await settle();

    expect(wrapper.find('[role="alert"]').exists()).toBe(false);

    wrapper.unmount();
  });

  it('shows the server error over a rejection message', async () => {
    const { wrapper } = mountFileField({
      accept: '.pdf',
      error: 'The resume failed to upload.',
    });

    await settle();

    await pickFiles(wrapper.element, [image]);

    expect(wrapper.get('[role="alert"]').text()).toBe(
      'The resume failed to upload.',
    );

    wrapper.unmount();
  });

  it('disables the button and the remove button with the field', async () => {
    const { wrapper } = mountFileField({ disabled: true }, pdf);

    await settle();

    expect(
      wrapper.get('[data-slot="file-input-trigger"]').attributes(),
    ).toHaveProperty('disabled');

    expect(
      wrapper.get('[aria-label="Remove resume.pdf"]').attributes(),
    ).toHaveProperty('disabled');

    wrapper.unmount();
  });
});

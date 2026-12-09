import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import { h, shallowRef } from 'vue';

import { dragFilesOver, dropFiles } from '@/components/ui/file-input/testing';

import FileDropzoneField from './FileDropzoneField.vue';

interface FileDropzoneFieldProps {
  error?: string;
  disabled?: boolean;
  accept?: string | Array<string>;
}

const pdf = new File(['%PDF'], 'resume.pdf', { type: 'application/pdf' });

const image = new File(['png'], 'avatar.png', { type: 'image/png' });

const mountFileDropzoneField = (props: FileDropzoneFieldProps = {}) => {
  const file = shallowRef<File | null>(null);

  const wrapper = mount(
    () =>
      h(FileDropzoneField, {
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

const dropzoneOf = (wrapper: ReturnType<typeof mount>): Element =>
  wrapper.get('[data-slot="file-input-dropzone"]').element;

describe('FileDropzoneField', () => {
  it('binds a dropped file with v-model and lists it below the zone', async () => {
    const { wrapper, file } = mountFileDropzoneField();

    await settle();

    const trigger = wrapper.get('[data-slot="file-input-trigger"]');

    expect(trigger.attributes('id')).toBe('resume');

    expect(trigger.attributes('aria-labelledby')).toContain(
      wrapper.get('label').attributes('id'),
    );

    await dropFiles(dropzoneOf(wrapper), [pdf]);

    expect(file.value).toBe(pdf);
    expect(wrapper.get('[role="listitem"]').text()).toContain('resume.pdf');

    wrapper.unmount();
  });

  it('passes the drag state to custom zone content', async () => {
    const wrapper = mount(
      () =>
        h(
          FileDropzoneField,
          { label: 'Cover', name: 'cover', accept: 'image/*' },
          {
            default: ({ state }: { state: { dragReject: boolean } }) =>
              h('p', state.dragReject ? 'Images only' : 'Drop an image'),
          },
        ),
      { attachTo: document.body },
    );

    await settle();

    expect(wrapper.text()).toContain('Drop an image');

    await dragFilesOver(dropzoneOf(wrapper), [pdf]);

    expect(wrapper.text()).toContain('Images only');

    expect(
      wrapper.get('[data-slot="file-input-dropzone"]').attributes(),
    ).toHaveProperty('data-drag-reject');

    wrapper.unmount();
  });

  it('explains a dropped file of the wrong type', async () => {
    const { wrapper, file } = mountFileDropzoneField({ accept: '.pdf' });

    await settle();

    await dropFiles(dropzoneOf(wrapper), [image]);

    expect(file.value).toBeNull();

    expect(wrapper.get('[role="alert"]').text()).toBe(
      "This file type isn't accepted.",
    );

    wrapper.unmount();
  });

  it('ignores drops while disabled', async () => {
    const { wrapper, file } = mountFileDropzoneField({ disabled: true });

    await settle();

    await dropFiles(dropzoneOf(wrapper), [pdf]);

    expect(file.value).toBeNull();

    expect(
      wrapper.get('[data-slot="file-input-trigger"]').attributes(),
    ).toHaveProperty('disabled');

    wrapper.unmount();
  });
});

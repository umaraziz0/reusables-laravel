import { settle } from '@ui-sdk/core/testing';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import { h, ref } from 'vue';

import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
} from '.';
import { dragFilesOver, dropFiles } from './testing';

const pdf = new File(['%PDF'], 'resume.pdf', { type: 'application/pdf' });

const image = new File(['png'], 'avatar.png', { type: 'image/png' });

const mountFileInput = (rootProps: Record<string, unknown> = {}) => {
  const files = ref<Array<File>>([]);

  const wrapper = mount(
    () =>
      h(
        FileInput,
        {
          value: files.value,
          'onUpdate:value': (value: Array<File>) => {
            files.value = value;
          },
          ...rootProps,
        },
        {
          default: () => [
            h(FileInputDropzone, null, {
              default: () => h(FileInputTrigger, null, () => 'Browse'),
            }),
            h(
              FileInputList,
              { 'aria-label': 'Files' },
              {
                default: () =>
                  h(FileInputItem, null, {
                    default: ({ state }: { state: { file: File } }) => [
                      state.file.name,
                      h(FileInputItemRemove),
                    ],
                  }),
              },
            ),
          ],
        },
      ),
    { attachTo: document.body },
  );

  return { wrapper, files };
};

describe('FileInput', () => {
  it('shows whether dragged files would be accepted on the drop zone', async () => {
    const { wrapper } = mountFileInput({ accept: '.pdf' });

    await settle();

    const dropzone = wrapper.get('[data-slot="file-input-dropzone"]');

    expect(dropzone.attributes()).not.toHaveProperty('data-dragging');

    await dragFilesOver(dropzone.element, [pdf]);

    expect(dropzone.attributes()).toHaveProperty('data-dragging');
    expect(dropzone.attributes()).toHaveProperty('data-drag-accept');

    wrapper.unmount();
  });

  it('flags dragged files of a type it does not accept', async () => {
    const { wrapper } = mountFileInput({ accept: '.pdf' });

    await settle();

    const dropzone = wrapper.get('[data-slot="file-input-dropzone"]');

    await dragFilesOver(dropzone.element, [image]);

    expect(dropzone.attributes()).toHaveProperty('data-drag-reject');

    wrapper.unmount();
  });

  it('lists a dropped file and removes it with its remove button', async () => {
    const { wrapper, files } = mountFileInput();

    await settle();

    await dropFiles(wrapper.get('[data-slot="file-input-dropzone"]').element, [
      pdf,
    ]);

    expect(files.value).toEqual([pdf]);
    expect(wrapper.get('[role="listitem"]').text()).toContain('resume.pdf');

    const remove = wrapper.get('[data-slot="file-input-item-remove"]');

    expect(remove.attributes('aria-label')).toBe('Remove resume.pdf');
    expect(remove.find('.lucide-x').exists()).toBe(true);

    await remove.trigger('click');

    await settle();

    expect(files.value).toEqual([]);
    expect(wrapper.find('[role="listitem"]').exists()).toBe(false);

    wrapper.unmount();
  });
});

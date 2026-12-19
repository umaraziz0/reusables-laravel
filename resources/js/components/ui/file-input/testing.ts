/**
 * Test helpers for file inputs. They hand files to the component through a
 * real `DataTransfer`, as the browser does for a drag or the file picker.
 */

import { settle } from '@ui-sdk/core/testing';

const dataTransferOf = (files: Array<File>): DataTransfer => {
  const dataTransfer = new DataTransfer();

  for (const file of files) {
    dataTransfer.items.add(file);
  }

  return dataTransfer;
};

const dispatchDragEvent = (
  target: Element,
  type: 'dragenter' | 'dragover' | 'drop',
  files: Array<File>,
): void => {
  target.dispatchEvent(
    new DragEvent(type, {
      bubbles: true,
      cancelable: true,
      dataTransfer: dataTransferOf(files),
    }),
  );
};

/** Drags files over a drop zone without dropping them. */
export const dragFilesOver = async (
  dropzone: Element,
  files: Array<File>,
): Promise<void> => {
  dispatchDragEvent(dropzone, 'dragenter', files);

  dispatchDragEvent(dropzone, 'dragover', files);

  await settle();
};

/** Drags files over a drop zone and drops them. */
export const dropFiles = async (
  dropzone: Element,
  files: Array<File>,
): Promise<void> => {
  await dragFilesOver(dropzone, files);

  dispatchDragEvent(dropzone, 'drop', files);

  await settle();
};

/** Chooses files in the picker, as the browser reports them to the hidden input. */
export const pickFiles = async (
  root: Element,
  files: Array<File>,
): Promise<void> => {
  const input = root.querySelector<HTMLInputElement>(
    '[data-slot="file-input-input"]',
  );

  if (!input) {
    throw new Error('No file input found to pick files with.');
  }

  input.files = dataTransferOf(files).files;

  input.dispatchEvent(new Event('change', { bubbles: true }));

  await settle();
};

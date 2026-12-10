/**
 * Test helpers for file inputs. happy-dom's `DataTransfer` doesn't report the
 * `Files` type a browser gives dragged files, so drags use a stand-in.
 */

import { settle } from '@ui-sdk/core/testing';

const fileDataTransfer = (files: Array<File>) => ({
  types: ['Files'],
  files,
  items: files.map((file) => ({
    kind: 'file',
    type: file.type,
    getAsFile: (): File => file,
    webkitGetAsEntry: (): null => null,
  })),
  dropEffect: 'none',
  effectAllowed: 'all',
});

const dispatchDragEvent = (
  target: Element,
  type: 'dragenter' | 'dragover' | 'drop',
  files: Array<File>,
): void => {
  const event = new Event(type, { bubbles: true, cancelable: true });

  Object.defineProperty(event, 'dataTransfer', {
    value: fileDataTransfer(files),
  });

  target.dispatchEvent(event);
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

/**
 * Chooses files in the picker, as the browser reports them to the hidden
 * input. An array stands in for the `FileList`, which keeps each `File`'s
 * identity where happy-dom's `DataTransfer` would copy it.
 */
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

  Object.defineProperty(input, 'files', {
    value: files,
    configurable: true,
    writable: true,
  });

  input.dispatchEvent(new Event('change', { bubbles: true }));

  await settle();
};

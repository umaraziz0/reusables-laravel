import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';

import Popover from './Popover.vue';
import { mountPreviewPage, pressKey } from './testing';

enableAutoUnmount(afterEach);

/** Opens the note popover, types a note and presses Escape in it. */
const mountPage = () => mountPreviewPage(Popover);

const escapeFromUnsavedNote = async (): Promise<void> => {
  await pressKey(
    page.getByRole('button', { name: 'Add note' }).element(),
    'Enter',
  );

  const note = document.querySelector<HTMLTextAreaElement>(
    '[role="dialog"] textarea',
  );

  expect(note).not.toBeNull();

  await userEvent.type(note!, 'Call the printer');

  await userEvent.keyboard('{Escape}');
};

describe('Popover preview', () => {
  it('escape keeps a popover with unsaved work open and asks to discard it', async () => {
    mountPage();

    await escapeFromUnsavedNote();

    await expect
      .element(page.getByRole('dialog', { name: 'Add a note' }))
      .toBeVisible();

    await expect
      .element(page.getByRole('alert'))
      .toMatchTextContent('Discard your note?');
  });

  it('keep editing returns focus to the note', async () => {
    mountPage();

    await escapeFromUnsavedNote();

    await pressKey(
      page
        .getByRole('dialog')
        .getByRole('button', { name: 'Keep editing' })
        .element(),
      'Enter',
    );

    await expect.element(page.getByRole('alert')).not.toBeInTheDocument();

    expect(document.activeElement?.tagName).toBe('TEXTAREA');
  });

  it('the arrow points at the trigger from the side the popover opens on', async () => {
    mountPage();

    await page.getByRole('button', { name: 'Help (Top)' }).click();

    const dialog = document.querySelector<HTMLElement>(
      '[role="dialog"][data-open]',
    );

    expect(
      dialog?.querySelector('[data-slot="popover-arrow"][data-side="top"]'),
    ).not.toBeNull();

    await Promise.all(
      dialog?.getAnimations().map((animation) => animation.finished) ?? [],
    );

    const arrow = dialog
      ?.querySelector('[data-slot="popover-arrow"]')
      ?.getBoundingClientRect();

    const panel = dialog?.getBoundingClientRect();

    const trigger = document
      .querySelector('button[aria-expanded="true"]')
      ?.getBoundingClientRect();

    expect((arrow?.bottom ?? 0) - (panel?.bottom ?? 0)).toBeGreaterThan(5);

    const tipToTrigger = (trigger?.top ?? 0) - (arrow?.bottom ?? 0);

    expect(tipToTrigger).toBeGreaterThanOrEqual(3);
    expect(tipToTrigger).toBeLessThanOrEqual(5);
  });
});

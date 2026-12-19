import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import Image from './Image.vue';
import { mountPreviewPage, queryOrFail } from './testing';

enableAutoUnmount(afterEach);

/**
 * Which file each screen size downloads, and whether images shift the page as
 * they load, need a fresh page load per screen size, so Pest browser tests
 * cover them.
 */
describe('Image preview', () => {
  it('an image with sources keeps the spacing its parent sets', () => {
    mountPreviewPage(Image);

    const image = queryOrFail('[data-test="art-direction"]');
    const caption = queryOrFail('p', image.closest('section') ?? document);

    expect(
      caption.getBoundingClientRect().top -
        image.getBoundingClientRect().bottom,
    ).toBe(16);
  });
});

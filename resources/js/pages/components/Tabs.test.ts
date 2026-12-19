import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';

import Tabs from './Tabs.vue';
import { mountPreviewPage, resetViewport, SETTLE } from './testing';

enableAutoUnmount(afterEach);

afterEach(resetViewport);

const mountPage = () => mountPreviewPage(Tabs);

describe('Tabs preview', () => {
  it('an overflowing tab list scrolls the selected tab into view on mobile', async () => {
    await page.viewport(390, 844);

    mountPage();

    const workspace = page.getByRole('tablist', { name: 'Workspace' });

    workspace.getByRole('tab', { name: 'Overview' }).element().focus();

    await userEvent.keyboard('{End}');

    await expect
      .element(workspace.getByRole('tab', { name: 'API keys' }))
      .toHaveAttribute('aria-selected', 'true');

    const layout = () => {
      const list = workspace.element();

      const tab = list
        .querySelector('[role="tab"][aria-selected="true"]')!
        .getBoundingClientRect();

      const indicator = list
        .querySelector('[data-slot="tabs-indicator"]')!
        .getBoundingClientRect();

      const box = list.getBoundingClientRect();

      return {
        listScrolls: list.scrollWidth > list.clientWidth && list.scrollLeft > 0,
        tabInView: tab.left >= box.left && tab.right <= box.right + 1,
        indicatorOnTab:
          Math.abs(indicator.left - tab.left) < 1 &&
          Math.abs(indicator.width - tab.width) < 1,
        pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    };

    // The list scrolls and the indicator slides, so wait for both to settle.
    await expect.poll(layout, SETTLE).toEqual({
      listScrolls: true,
      tabInView: true,
      indicatorOnTab: true,
      pageOverflow: 0,
    });
  });
});

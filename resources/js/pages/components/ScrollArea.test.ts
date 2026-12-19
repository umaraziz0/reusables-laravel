import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { page, userEvent } from 'vite-plus/test/browser/context';

import ScrollArea from './ScrollArea.vue';
import {
  mountPreviewPage,
  pressKey,
  queryOrFail,
  resetViewport,
  SETTLE,
} from './testing';

enableAutoUnmount(afterEach);

afterEach(resetViewport);

const mountPage = () => mountPreviewPage(ScrollArea);

/** The scrollable viewport with the given label. */
const viewportOf = (label: string): HTMLElement =>
  queryOrFail(`[aria-label="${label}"]`);

/** The scroll area root around the viewport with the given label. */
const rootOf = (label: string): HTMLElement => {
  const root = viewportOf(label).closest<HTMLElement>(
    '[data-slot="scroll-area"]',
  );

  if (!root) {
    throw new Error(`No scroll area around "${label}".`);
  }

  return root;
};

const rectOf = (root: HTMLElement, selector: string): DOMRect =>
  queryOrFail(selector, root).getBoundingClientRect();

/** Focuses the viewport with the given label and presses a key in it. */
const press = (label: string, key: string): Promise<void> =>
  pressKey(viewportOf(label), key);

const nextFrame = () =>
  new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });

/** Resolves with the viewport's scroll position once it holds for ten frames. */
const settledScrollTop = async (label: string): Promise<number> => {
  let scrollTop = viewportOf(label).scrollTop;
  let steadyFrames = 0;

  while (steadyFrames < 10) {
    await nextFrame();

    const current = viewportOf(label).scrollTop;

    steadyFrames = current === scrollTop ? steadyFrames + 1 : 0;

    scrollTop = current;
  }

  return scrollTop;
};

const thumbToTrack = (label: string) => {
  const track = rectOf(rootOf(label), '[data-slot="scroll-area-scrollbar"]');
  const thumb = rectOf(rootOf(label), '[data-slot="scroll-area-thumb"]');

  return {
    fromStart: thumb.top - track.top,
    fromEnd: track.bottom - thumb.bottom,
    fromLeft: thumb.left - track.left,
  };
};

const fadeHeight = (label: string, edge: 'top' | 'bottom'): number =>
  rectOf(rootOf(label), `[data-slot="scroll-area-fade"][data-edge="${edge}"]`)
    .height;

const isScrollbarVisible = (label: string, orientation?: string): boolean =>
  rootOf(label)
    .querySelector(
      orientation
        ? `[data-slot="scroll-area-scrollbar"][data-orientation="${orientation}"]`
        : '[data-slot="scroll-area-scrollbar"]',
    )
    ?.hasAttribute('data-visible') ?? false;

const releaseNotesEdges = () => ({
  atStart: rootOf('Release notes').hasAttribute('data-at-y-start'),
  atEnd: rootOf('Release notes').hasAttribute('data-at-y-end'),
  topFade: fadeHeight('Release notes', 'top') > 0,
  bottomFade: fadeHeight('Release notes', 'bottom') > 0,
});

const buildLogStickiness = () => ({
  atEnd: rootOf('Build log').hasAttribute('data-at-end'),
  sticking: rootOf('Build log').hasAttribute('data-sticking'),
});

describe('ScrollArea preview', () => {
  it('the thumb shows on hover and tracks the scroll position', async () => {
    mountPage();

    await userEvent.hover(viewportOf('Tags'));

    await expect.poll(() => isScrollbarVisible('Tags'), SETTLE).toBe(true);

    await expect
      .poll(() => thumbToTrack('Tags').fromStart, SETTLE)
      .toBeLessThan(3);

    await press('Tags', 'End');

    await expect
      .poll(() => Math.abs(thumbToTrack('Tags').fromEnd), SETTLE)
      .toBeLessThan(3);
  });

  it('the root marks the edges and the fades grow away from them', async () => {
    mountPage();

    await expect.poll(releaseNotesEdges, SETTLE).toEqual({
      atStart: true,
      atEnd: false,
      topFade: false,
      bottomFade: true,
    });

    await press('Release notes', 'PageDown');

    await expect
      .poll(releaseNotesEdges, SETTLE)
      .toMatchObject({ atStart: false, topFade: true });

    await press('Release notes', 'End');

    await expect
      .poll(releaseNotesEdges, SETTLE)
      .toMatchObject({ atEnd: true, bottomFade: false });
  });

  it('a horizontal scroll area scrolls sideways with the keyboard and its thumb follows', async () => {
    await page.viewport(1440, 900);

    mountPage();

    await expect
      .poll(() => rootOf('Palette').hasAttribute('data-overflow-x'), SETTLE)
      .toBe(true);

    await expect
      .poll(() => isScrollbarVisible('Palette', 'horizontal'), SETTLE)
      .toBe(true);

    await expect
      .poll(() => thumbToTrack('Palette').fromLeft, SETTLE)
      .toBeLessThan(3);

    await press('Palette', 'ArrowRight');

    await expect
      .poll(() => viewportOf('Palette').scrollLeft, SETTLE)
      .toBeGreaterThan(0);

    await expect
      .poll(() => thumbToTrack('Palette').fromLeft, SETTLE)
      .toBeGreaterThan(3);
  });

  it('content that overflows both ways shows both scrollbars and the corner', async () => {
    await page.viewport(1440, 900);

    mountPage();

    await expect
      .poll(
        () => ({
          overflowX: rootOf('Releases').hasAttribute('data-overflow-x'),
          overflowY: rootOf('Releases').hasAttribute('data-overflow-y'),
          visibleScrollbars: rootOf('Releases').querySelectorAll(
            '[data-slot="scroll-area-scrollbar"][data-visible]',
          ).length,
          hasCorner:
            rootOf('Releases').querySelector(
              '[data-slot="scroll-area-corner"]',
            ) !== null,
        }),
        SETTLE,
      )
      .toEqual({
        overflowX: true,
        overflowY: true,
        visibleScrollbars: 2,
        hasCorner: true,
      });
  });

  it('the controller scrolls the area from outside and reports the edge', async () => {
    mountPage();

    const edge = page.getByTestId('tags-edge');

    await page.getByRole('button', { name: 'Jump to the end' }).click();

    await expect.element(edge).toMatchTextContent('Edge: end');

    await expect
      .poll(() => rootOf('Controlled tags').hasAttribute('data-at-end'), SETTLE)
      .toBe(true);

    await page.getByRole('button', { name: 'Back to top' }).click();

    await expect.element(edge).toMatchTextContent('Edge: start');
  });

  it('a log that sticks to the end keeps new messages in view until the user scrolls up', async () => {
    mountPage();

    const addMessage = page.getByRole('button', { name: 'Add message' });

    await addMessage.click();

    await expect
      .element(page.getByText('Build step 13 finished.'))
      .toBeInTheDocument();

    await expect
      .poll(buildLogStickiness, SETTLE)
      .toEqual({ atEnd: true, sticking: true });

    await press('Build log', 'PageUp');

    await expect
      .poll(
        () =>
          rootOf('Build log')
            .querySelector('[data-slot="scroll-area-scroll-to-end"]')
            ?.hasAttribute('data-visible'),
        SETTLE,
      )
      .toBe(true);

    await expect
      .poll(buildLogStickiness, SETTLE)
      .toMatchObject({ atEnd: false });

    const scrollTopBeforeMessage = await settledScrollTop('Build log');

    await addMessage.click();

    await expect
      .element(page.getByText('Build step 14 finished.'))
      .toBeInTheDocument();

    expect(await settledScrollTop('Build log')).toBe(scrollTopBeforeMessage);

    await page.getByRole('button', { name: 'Jump to latest' }).click();

    await expect
      .poll(buildLogStickiness, SETTLE)
      .toEqual({ atEnd: true, sticking: true });
  });

  it('a scroll area with a maximum height scrolls long content and shrinks to short content', async () => {
    mountPage();

    await press('Long list', 'End');

    await expect
      .poll(
        () => ({
          overflowY: rootOf('Long list').hasAttribute('data-overflow-y'),
          atStart: rootOf('Long list').hasAttribute('data-at-y-start'),
          atEnd: rootOf('Long list').hasAttribute('data-at-y-end'),
        }),
        SETTLE,
      )
      .toEqual({ overflowY: true, atStart: false, atEnd: true });

    expect(viewportOf('Long list').clientHeight).toBeLessThanOrEqual(160);
    expect(viewportOf('Short list').clientHeight).toBeLessThan(100);
  });
});

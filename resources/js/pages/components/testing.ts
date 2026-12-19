/**
 * Test helpers for component preview pages. They mount a page with the app's
 * CSS in Vitest browser mode, without its Inertia layout, which needs a booted
 * app.
 */

import '../../../css/app.css';
import type { Component } from 'vue';

import { mount } from '@vue/test-utils';
import { page, userEvent } from 'vite-plus/test/browser/context';

/** Animations and lazy rendering get up to two seconds to settle. */
export const SETTLE = { timeout: 2000 };

/** The viewport browser tests run in, as set in `vite.config.ts`. */
export const resetViewport = (): Promise<void> => page.viewport(1024, 768);

/** Mounts a preview page in the document, with Inertia's `Head` stubbed. */
export const mountPreviewPage = (
  previewPage: Component,
  stubs: Record<string, Component | boolean> = {},
) =>
  mount(previewPage, {
    attachTo: document.body,
    global: { stubs: { Head: true, ...stubs } },
  });

/** Returns the element matching the selector, or fails the test. */
export const queryOrFail = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T => {
  const element = root.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Nothing matches ${selector}.`);
  }

  return element;
};

/** Returns the preview page's example section with the given heading, or fails the test. */
export const sectionTitled = (heading: string): HTMLElement => {
  const section = [...document.querySelectorAll('section')].find(
    (element) => element.querySelector('h3')?.textContent.trim() === heading,
  );

  if (!section) {
    throw new Error(`No example titled "${heading}".`);
  }

  return section;
};

/** Focuses the element and presses a key on it, as a keyboard user would. */
export const pressKey = async (
  element: HTMLElement | SVGElement,
  key: string,
): Promise<void> => {
  element.focus();

  await userEvent.keyboard(`{${key}}`);
};

/** Switches the page to the dark theme, as the appearance setting does. */
export const useDarkTheme = (): void => {
  document.documentElement.classList.add('dark');
};

/** Switches the page back to the light theme. */
export const useLightTheme = (): void => {
  document.documentElement.classList.remove('dark');
};

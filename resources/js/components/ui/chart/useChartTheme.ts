import type { ChartCategory } from './cartesian';
import type { ChartRow } from './chartBase';
import type { ComputedRef, Ref } from 'vue';

import { useMutationObserver } from '@vueuse/core';
import { computed, shallowRef } from 'vue';

/** Chart colours resolved to `rgb()`, which ECharts can parse. */
export type ChartTheme = {
  colors: Array<string>;
  background: string;
  border: string;
  mutedForeground: string;
  popover: string;
  popoverForeground: string;
};

const SERIES_TOKENS = [
  '--chart-1',
  '--chart-2',
  '--chart-3',
  '--chart-4',
  '--chart-5',
];

/** Used during server rendering, where there are no CSS tokens to read. */
const FALLBACK_THEME: ChartTheme = {
  colors: SERIES_TOKENS.map(() => 'rgb(115, 115, 115)'),
  background: 'rgb(255, 255, 255)',
  border: 'rgb(229, 229, 229)',
  mutedForeground: 'rgb(115, 115, 115)',
  popover: 'rgb(255, 255, 255)',
  popoverForeground: 'rgb(10, 10, 10)',
};

const isBrowser = (): boolean => globalThis.document !== undefined;

/** One canvas, created on first use, for every colour the charts resolve. */
let paintContext: CanvasRenderingContext2D | null | undefined;

/**
 * Converts any CSS colour, such as `oklch()`, to `rgba()` by painting one
 * pixel: ECharts' colour parser only understands hex, rgb and hsl.
 */
const paintColor = (color: string): string => {
  paintContext ??= document
    .createElement('canvas')
    .getContext('2d', { willReadFrequently: true });

  if (!paintContext || color === '') {
    return color;
  }

  paintContext.clearRect(0, 0, 1, 1);

  paintContext.fillStyle = color;

  paintContext.fillRect(0, 0, 1, 1);

  const [red, green, blue, alpha] = paintContext.getImageData(0, 0, 1, 1).data;

  return `rgba(${red}, ${green}, ${blue}, ${Math.round((alpha / 255) * 100) / 100})`;
};

const CSS_VARIABLE = /^var\(\s*(--[\w-]+)\s*\)$/u;

/**
 * Resolves a CSS colour, or a `var(--token)` reference to one, to `rgba()` so
 * ECharts can parse it. Returns the input unchanged outside the browser.
 */
export const resolveChartColor = (color: string): string => {
  if (!isBrowser()) {
    return color;
  }

  const variable = CSS_VARIABLE.exec(color.trim())?.[1];

  const value = variable
    ? getComputedStyle(document.documentElement)
        .getPropertyValue(variable)
        .trim()
    : color;

  return paintColor(value);
};

const token = (name: string): string => resolveChartColor(`var(${name})`);

const readTheme = (): ChartTheme => {
  return {
    colors: SERIES_TOKENS.map((name) => token(name)),
    background: token('--background'),
    border: token('--border'),
    mutedForeground: token('--muted-foreground'),
    popover: token('--popover'),
    popoverForeground: token('--popover-foreground'),
  };
};

/**
 * Reads the chart colours from the app's CSS tokens and reads them again
 * whenever the `dark` class on `<html>` changes, so charts follow the
 * appearance setting.
 */
export const useChartTheme = (): Readonly<Ref<ChartTheme>> => {
  const theme = shallowRef<ChartTheme>(
    isBrowser() ? readTheme() : FALLBACK_THEME,
  );

  if (isBrowser()) {
    const root = document.documentElement;
    let isDark = root.classList.contains('dark');

    useMutationObserver(
      root,
      () => {
        if (root.classList.contains('dark') === isDark) {
          return;
        }

        isDark = !isDark;

        theme.value = readTheme();
      },
      { attributeFilter: ['class'] },
    );
  }

  return theme;
};

/**
 * Computes `read` again whenever `theme` changes. Colours resolved from the
 * DOM, such as a `var(--token)`, change with the appearance setting, but
 * Vue can't see that, so the theme stands in as the dependency.
 */
const computedWithTheme = <Value>(
  theme: Readonly<Ref<ChartTheme>>,
  read: () => Value,
): ComputedRef<Value> =>
  computed(() => {
    // oxlint-disable-next-line typescript/no-meaningless-void-operator -- Reads the theme only to re-run when it changes; the colours come from the DOM.
    void theme.value;

    return read();
  });

/**
 * Resolves each colour, which may be a `var(--token)` or an `oklch()` value,
 * to a form ECharts can parse, and again in dark mode.
 */
export const useResolvedColors = (
  colors: () => Array<string>,
  theme: Readonly<Ref<ChartTheme>>,
): ComputedRef<Array<string>> =>
  computedWithTheme(theme, () =>
    colors().map((color) => resolveChartColor(color)),
  );

/**
 * Resolves each category's own colour, which may be a `var(--token)` or an
 * `oklch()` value, and again in dark mode.
 */
export const useResolvedCategories = <Row extends ChartRow>(
  categories: () => Array<ChartCategory<Row>>,
  theme: Readonly<Ref<ChartTheme>>,
): ComputedRef<Array<ChartCategory<Row>>> =>
  computedWithTheme(theme, () =>
    categories().map((category) =>
      typeof category === 'object' && category.color
        ? { ...category, color: resolveChartColor(category.color) }
        : category,
    ),
  );

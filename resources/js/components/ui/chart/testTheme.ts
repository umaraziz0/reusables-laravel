import type { ChartTheme } from './useChartTheme';

/**
 * A chart theme for builder tests. Each colour is distinct and easy to spot
 * in an assertion: series colours run from `rgb(1, 1, 1)` to `rgb(5, 5, 5)`.
 */
export const testTheme: ChartTheme = {
  colors: [
    'rgb(1, 1, 1)',
    'rgb(2, 2, 2)',
    'rgb(3, 3, 3)',
    'rgb(4, 4, 4)',
    'rgb(5, 5, 5)',
  ],
  background: 'rgb(250, 250, 250)',
  border: 'rgb(200, 200, 200)',
  mutedForeground: 'rgb(100, 100, 100)',
  popover: 'rgb(255, 255, 255)',
  popoverForeground: 'rgb(10, 10, 10)',
};

/**
 * Test helpers that read what a chart's SVG renderer drew.
 */

import { queryOrFail } from '../testing';

/** The chart with the given slot and accessible label. */
export const chartOf = (slot: string, title: string): HTMLElement =>
  queryOrFail(`[data-slot="${slot}"][aria-label="${title}"]`);

/** The text of every label the chart drew: axes, legend and data labels. */
export const chartText = (chart: Element): Array<string> =>
  [...chart.querySelectorAll('svg text')].map((text) => text.textContent);

/**
 * Reads a line or area chart: its text, the colour of each line and how many
 * separate pieces it is drawn in, the point markers shown, and how many areas
 * are filled with a gradient.
 */
export const readLineSeriesChart = (slot: string, title: string) => {
  const chart = chartOf(slot, title);
  const paths = [...chart.querySelectorAll('svg path')];
  const segments: Record<string, number> = {};

  for (const line of paths) {
    const stroke = line.getAttribute('stroke');

    if (line.getAttribute('fill') !== 'none' || !stroke?.startsWith('rgb')) {
      continue;
    }

    const pieces = (line.getAttribute('d')?.match(/M/g) ?? []).length;

    segments[stroke] = (segments[stroke] ?? 0) + pieces;
  }

  return {
    text: chartText(chart),
    strokes: Object.keys(segments),
    segments,
    markers: paths.flatMap((path) =>
      path.getAttribute('d')?.startsWith('M1 0A1') &&
      path.getAttribute('fill-opacity') !== '0'
        ? [
            {
              fill: path.getAttribute('fill'),
              ring: path.getAttribute('stroke'),
            },
          ]
        : [],
    ),
    fills: paths.filter((path) => path.getAttribute('fill')?.startsWith('url('))
      .length,
  };
};

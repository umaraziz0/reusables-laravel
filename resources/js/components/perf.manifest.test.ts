import type { PerfEntry } from './perf.manifest';

import { describe, expect, it } from 'vite-plus/test';

import { componentPerf } from './perf.manifest';

const REGISTRY: Readonly<Record<string, PerfEntry>> = componentPerf;

const SOURCES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('./**/*.vue', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  ).map(([path, source]) => [path.slice(2), source]),
);

const PERF_TESTS = new Set(
  Object.keys(import.meta.glob('./**/*.perf.test.ts')).map((path) =>
    path.slice(2),
  ),
);

const KEYS = Object.keys(REGISTRY);

/**
 * Whether the template loops over data: any `v-for` except slot forwarding
 * (`in $slots`) and fixed counts (`in 5`).
 */
function rendersList(source: string): boolean {
  const template = source.slice(source.indexOf('<template'));

  return [...template.matchAll(/v-for="[^"]*?\s(?:in|of)\s+([^"]+)"/g)].some(
    ([, list = '']) => !/^(\$slots|\d+)$/.test(list.trim()),
  );
}

describe('component performance registry', () => {
  it('has an entry for every component that renders a list', () => {
    const unlisted = Object.keys(SOURCES).filter(
      (component) =>
        rendersList(SOURCES[component] ?? '') && !(component in REGISTRY),
    );

    expect(
      unlisted,
      'Add these to perf.manifest.ts as perf-tested or exempt with a reason',
    ).toEqual([]);
  });

  it('has no keys for components that do not exist', () => {
    expect(KEYS.filter((key) => !(key in SOURCES))).toEqual([]);
  });

  it('gives every exemption a reason', () => {
    const unexplained = KEYS.filter((key) => {
      const entry = REGISTRY[key];

      return entry !== 'perf-tested' && entry?.exempt.trim() === '';
    });

    expect(unexplained).toEqual([]);
  });

  it('has a perf test for every perf-tested key', () => {
    const untested = KEYS.filter(
      (key) =>
        REGISTRY[key] === 'perf-tested' &&
        !PERF_TESTS.has(key.replace(/\.vue$/, '.perf.test.ts')),
    );

    expect(untested).toEqual([]);
  });
});

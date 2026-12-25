/**
 * Checks the gzip size of the built assets in public/build against
 * .github/bundle-budgets.json. Run `pnpm run build` first.
 *
 * - `initial`: what every first visit downloads, the app entry, the
 *   chunks it imports statically and its CSS.
 * - Each page: what visiting that page adds on top of `initial`. Pages
 *   without their own budget use `defaultPage`.
 * - `total`: every JS and CSS file in the build.
 *
 * `--update` rewrites the budgets at the current sizes plus 10% headroom,
 * and at least 2 kB.
 * Commit that change on purpose: it is the place a size increase is
 * reviewed.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { Schema } from 'effect';

const Manifest = Schema.Record(
  Schema.String,
  Schema.Struct({
    file: Schema.String,
    imports: Schema.String.pipe(Schema.Array, Schema.optional),
    css: Schema.String.pipe(Schema.Array, Schema.optional),
  }),
);

const Budgets = Schema.Struct({
  initial: Schema.Int,
  total: Schema.Int,
  defaultPage: Schema.Int,
  pages: Schema.Record(Schema.String, Schema.Int),
});

const BUILD_DIR = 'public/build';
const MANIFEST_PATH = 'public/build/manifest.json';
const BUDGETS_PATH = '.github/bundle-budgets.json';
const ENTRY = 'resources/js/app.ts';
const ENTRY_CSS = 'resources/css/app.css';
const PAGE_PREFIX = 'resources/js/pages/';
const HEADROOM = 1.1;
/** Keeps small pages from failing on every edit. */
const MIN_HEADROOM_BYTES = 2048;

const manifest = Schema.decodeUnknownSync(Manifest)(
  JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')),
);

const gzipSizes = new Map<string, number>();

function gzipSize(file: string): number {
  let size = gzipSizes.get(file);

  if (size === undefined) {
    // oxlint-disable-next-line security/detect-non-literal-fs-filename -- `file` comes from the Vite manifest, not user input.
    size = gzipSync(readFileSync(join(BUILD_DIR, file))).length;

    gzipSizes.set(file, size);
  }

  return size;
}

/** The files `key` loads before it runs: itself, its static imports and their CSS. */
function staticFiles(key: string, files = new Set<string>()): Set<string> {
  const chunk = manifest[key];

  if (!chunk || files.has(chunk.file)) {
    return files;
  }

  files.add(chunk.file);

  chunk.css?.forEach((css) => files.add(css));

  chunk.imports?.forEach((imported) => staticFiles(imported, files));

  return files;
}

function sum(files: Iterable<string>): number {
  let total = 0;

  for (const file of files) {
    total += gzipSize(file);
  }

  return total;
}

const initialFiles = staticFiles(ENTRY);

staticFiles(ENTRY_CSS, initialFiles);

const sizes = {
  initial: sum(initialFiles),
  total: sum(
    new Set(
      Object.values(manifest).flatMap((chunk) => [
        chunk.file,
        ...(chunk.css ?? []),
      ]),
    ),
  ),
  pages: Object.fromEntries(
    Object.keys(manifest)
      .filter((key) => key.startsWith(PAGE_PREFIX))
      .sort()
      .map((key) => [
        key.slice(PAGE_PREFIX.length),
        sum([...staticFiles(key)].filter((file) => !initialFiles.has(file))),
      ]),
  ),
};

const withHeadroom = (size: number): number =>
  Math.ceil(Math.max(size * HEADROOM, size + MIN_HEADROOM_BYTES));

if (process.argv.includes('--update')) {
  const pageSizes = Object.values(sizes.pages);

  const budgets: typeof Budgets.Type = {
    initial: withHeadroom(sizes.initial),
    total: withHeadroom(sizes.total),
    defaultPage: withHeadroom(Math.max(...pageSizes)),
    pages: Object.fromEntries(
      Object.entries(sizes.pages).map(([page, size]) => [
        page,
        withHeadroom(size),
      ]),
    ),
  };

  writeFileSync(BUDGETS_PATH, `${JSON.stringify(budgets, null, 2)}\n`);

  process.stdout.write(`Wrote ${BUDGETS_PATH}.\n`);

  process.exit(0);
}

const budgets = Schema.decodeUnknownSync(Budgets)(
  JSON.parse(readFileSync(BUDGETS_PATH, 'utf8')),
);

const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)} kB`;

const checks: Array<{ name: string; size: number; budget: number }> = [
  { name: 'initial', size: sizes.initial, budget: budgets.initial },
  { name: 'total', size: sizes.total, budget: budgets.total },
  ...Object.entries(sizes.pages).map(([page, size]) => ({
    name: `page ${page}`,
    size,
    budget: budgets.pages[page] ?? budgets.defaultPage,
  })),
];

const over = checks.filter((check) => check.size > check.budget);

for (const check of checks) {
  const status = check.size > check.budget ? 'OVER' : 'ok';

  process.stdout.write(
    `${status.padEnd(4)} ${check.name}: ${kb(check.size)} gzip / ${kb(check.budget)} budget\n`,
  );
}

if (over.length > 0) {
  process.stderr.write(
    `\n${over.length} bundle budget(s) exceeded. Shrink the change, or if the growth is intended, run \`pnpm run bundle:check --update\` and commit ${BUDGETS_PATH}.\n`,
  );

  process.exit(1);
}

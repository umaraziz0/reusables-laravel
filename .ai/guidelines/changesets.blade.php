{{-- Kept verbatim so Pint's laravel_blade rule (pre-commit) doesn't reflow the Markdown. --}}
@verbatim
# Changesets

Release notes come from Changesets, not from commit messages. Every PR needs a changeset; the `Changeset` workflow fails without one unless the PR has the `no-changeset` label.

- User-facing change: `pnpm exec changeset --minor reusables-laravel -m "<summary>"` for a feature, `--patch` for a fix. While the version is 0.x, use `--minor` for a breaking change too, never `--major`.
- No user-facing change (docs, CI, tests, internal refactors): `pnpm exec changeset --empty`.
- One changeset per PR, not per commit. Write the summary for someone reading the release notes: what they can now do or what stopped breaking, not how the code changed. Edit the generated `.changeset/*.md` file to add detail.

See `CONTRIBUTING.md#changesets`.
@endverbatim

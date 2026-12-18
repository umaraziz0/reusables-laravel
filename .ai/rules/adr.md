---
paths:
  - 'docs/adr/**'
---

# ADRs

## Write an ADR only when it's absolutely necessary

Add a file to `docs/adr/` only for a decision that meets all three: hard to reverse (data shape, infrastructure, a public contract), surprising without context (it goes against a framework default or the option an agent would pick by itself, as ADR-0001 does), and the result of a real trade-off someone would otherwise reopen. If any is missing, put the reasoning in the PR description, a code comment or a `.ai/rules` rule instead. Never record what a linter, config or `.ai/rules` rule already enforces, a choice local to one feature, or an easily swapped library pick. Ask the user before writing a new ADR.

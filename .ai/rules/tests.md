---
paths:
  - 'tests/**'
---

# Tests

## Typed Config reads in tests

Read config with the typed getters (`Config::string`, `integer`, `boolean`, `array`). Override it with `config([...])` or `Config::set`.

## Array item layout

Put each PHP array on one line, or each direct item on its own line with both brackets on their own lines; a single nested-array item (`[$attribute => [ ... ]]`) may share the wrapper's lines. PHPStan enforces this as `arrayLayout.itemPerLine`; only `tests/PHPStan/Fixtures` is excluded.

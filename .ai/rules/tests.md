---
paths:
  - 'tests/**'
---

# Tests

## Typed Config reads in tests

Read config with the typed getters (`Config::string`, `integer`, `boolean`, `array`). Override it with `config([...])` or `Config::set`.

## Array item layout

Put each PHP array on one line, or each direct item on its own line with both brackets on their own lines; a single nested-array item (`[$attribute => [ ... ]]`) may share the wrapper's lines. PHPStan enforces this as `arrayLayout.itemPerLine`; only `tests/PHPStan/Fixtures` is excluded.

## Running the full suite

Run the full suite with `php artisan test --compact --parallel`. It is several times faster than a plain run, and each process gets its own database. A run that uses `RefreshDatabase` waits while another run holds the same testing database. With `--parallel` it waits without printing a message, so a run that seems stuck at the start may be waiting for another one.

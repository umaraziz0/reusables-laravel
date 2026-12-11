---
paths:
  - 'database/migrations/**'
---

# Migrations

## Typed Config in migrations

Read config with the typed getters (`Config::string`, `integer`, `boolean`, `array`). For a DB connection that may be null, use `Config::get` and narrow with `is_string`.

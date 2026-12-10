---
paths:
  - 'app/**'
---

# App

## Typed Config reads

Read config with the typed getters (`Config::string`, `integer`, `boolean`, `array`). When null or another type is legitimate (e.g. an optional queue name), use `Config::get` and narrow with `is_*`. Write with `Config::set`. Cast `env()` values in `config/*.php` so the typed getters receive the right type.

## WriteLog three-part operational messages

Operational logs go through WriteLog. Pass `module`, `action`, and `message` separately (modules API, CMS, Jobs, etc; Title Case action; lowercase message). WriteLog joins them as `{Module} - {Action} - {message}`. Wrappers in `app/Actions/Logging` take the same three params. Do not call Log:: directly (enforced by ArchTest, along with logger(), info() and injected loggers).

## Activity log through LogActivity

Record audit activity with `App\Actions\Logging\LogActivity`, which takes the same `module`, `action`, and `message` params, queues an encrypted job outside local, and redacts sensitive attributes and properties. Do not add the `LogsActivity`/`HasActivity` traits or call `activity()` outside `RecordActivity`; both skip the queue and redaction. The `activitylog-development` skill covers the package API, but this wrapper takes precedence.

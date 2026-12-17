# Coding Standards

Read at review time. Anything Pint, Rector, PHPStan, or Sloppy enforces in CI is out of scope here.

## Sources

- `.ai/rules/` path-scoped project rules; `.ai/rules/index.md` maps globs to files.
- `docs/agents/sloppy-rules.md` describes each Sloppy rule (SL101–SL303) and the fix it expects.

## Fluent method chains

Long or multi-step fluent chains put each `->method()` on its own line, with the receiver on the first line. Short chains that read as one expression (`$request->session()->get('status')`, `Limit::perMinute(5)->by($key)`) stay on one line.

## Thin controllers

A controller method resolves its inputs, calls actions, and returns a response. Queries and other logic live in an action under `app/Actions/<Domain>/`, even when only one route uses them.

## Action names

An action that reads data is named `Get<Thing>` (`GetUsers`, `GetUserByUuid`), whether it returns one model or a list, and whether or not it throws when nothing is found. Name other actions after what they do (`CreateUser`, `ValidateCaptcha`).

## API responses

Every API response goes through `App\Http\Responses\ApiResponse`, by way of the `ApiResponseHelpers` methods (`respondSuccess`, `respondCreated`, `respondNotFound`, ...), so every response has the same envelope. Build no JSON response by hand in an API controller.

## Route groups

Routes that share a path prefix go in one `Route::prefix('users')->name('users.')->group(...)`, rather than repeating the prefix and name on each route.

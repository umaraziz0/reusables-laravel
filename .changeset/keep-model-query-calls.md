---
reusables-laravel: patch
---

`composer lint` no longer rewrites `Model::query()->with(...)` to `Model::with(...)` or `Model::query()->get()` to `Model::all()`. Rector 2.9.6 added that rewrite to its Laravel code quality set, and it is now skipped, so explicit `query()` calls stay as written.

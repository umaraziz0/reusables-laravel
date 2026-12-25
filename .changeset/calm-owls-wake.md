---
reusables-laravel: minor
---

Tests now fail when code sleeps through Laravel's `Sleep` helper without `Sleep::fake()`, instead of silently skipping the wait. Add `Sleep::fake()` to tests that expect a sleep, including failed logins and password resets, which Laravel pads to a fixed duration.

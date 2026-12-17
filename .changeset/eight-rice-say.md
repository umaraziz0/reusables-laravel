---
reusables-laravel: patch
---

In production, lazy loading a relation or filling a field that isn't fillable no longer fails the request: it is logged as a warning instead. Reading a column the query didn't select still fails everywhere, and tests and local development still throw on all three.

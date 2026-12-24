---
reusables-laravel: minor
---

Remove Laravel IDE Helper. `composer update` no longer rewrites your models. PHPStan reads their types from the migrations and `casts()`, so add a handwritten `@property` only where it can't, such as for models from packages.

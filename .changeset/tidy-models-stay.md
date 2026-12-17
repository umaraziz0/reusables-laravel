---
reusables-laravel: patch
---

Composer dependencies are updated, including the Symfony and Guzzle releases that fix 37 published security advisories.

`composer update` no longer leaves your models modified: it now runs Rector and Pint on `app/Models` after IDE Helper rewrites the docblocks. An attribute with a cast and only a mutator is now documented with the type of the cast, for example `CarbonImmutable|null` instead of `DateTimeInterface|string|null|null`.

Rector's Laravel rules now come from `rector/rector`, so `driftingly/rector-laravel` is no longer a dependency. If your project requires it, run `composer remove --dev driftingly/rector-laravel` before you update Rector to 2.9.5 or later.

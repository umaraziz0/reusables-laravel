---
reusables-laravel: minor
---

The `do` (DigitalOcean Spaces) disk now stores new files as private and throws an exception when an operation fails. If you relied on public files, link to them with `temporaryUrl()` or set the visibility to `public` on upload. If you checked for a `false` return value, catch the exception instead.

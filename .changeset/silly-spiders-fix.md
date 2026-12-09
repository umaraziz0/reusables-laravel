---
reusables-laravel: minor
---

The local Herd site now runs on HTTPS by default, so passkeys and Inertia history encryption work on the .test site in development. Run `herd init` (or `herd secure`) once, and Vite serves over HTTPS with Herd's certificate.

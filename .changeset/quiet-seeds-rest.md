---
reusables-laravel: patch
---

The demo accounts and the user factory now use the password `placeholder` instead of `password`, so a new test that logs in with the factory password no longer trips the pre-commit secret scan. Run `php artisan migrate:fresh --seed` to give your local demo accounts the new password.

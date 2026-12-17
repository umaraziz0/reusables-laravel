---
reusables-laravel: minor
---

Sign-up, profile updates and user creation through the API now reject email addresses that are probably typos (`user@gmail`) or that mix lookalike letters from different scripts (`pаypal@example.com` with a Cyrillic "а"). Internationalized domains such as `user@münchen.de` still work.

Before upgrading:

- Install the `intl` PHP extension on every server. It is now required, and `composer install` fails without it.
- Existing users whose stored address is now rejected, such as `admin@localhost`, can't save their profile until they change it. They can still sign in.
- Addresses that mix Latin with Cyrillic, Greek or Arabic, such as `иван@example.com`, are rejected too, even when they are real. If your users have addresses like these, remove `spoof` from `emailRules()` in `app/Concerns/ProfileValidationRules.php`.

---
reusables-laravel: minor
---

Adds a PasswordField form component, so users can show or hide the typed password before submitting. Submitting the form hides the password again, and the caret stays in place when toggling. It is built on a new Password Input UI component wrapping UI SDK's Password Input, and both have preview pages.

InputField's `type` now accepts only text-like types (`text`, `email`, `number`, `search`, `tel`, `url`). Use PasswordField for passwords.

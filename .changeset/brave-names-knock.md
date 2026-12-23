---
'reusables-laravel': patch
---

Registration and profile updates check names, and names such as "Muh. Rizky" and "Budi, S.Kom" are accepted.

- A name can have letters of any alphabet, spaces, periods, commas, hyphens and apostrophes. It starts with a letter or an apostrophe, so a spreadsheet never reads it as a formula.
- `ValidName` is gone. `nameRules()` has the full rule, so remove `new ValidName` where you added it.
- The API docs no longer show a pattern for fields with a `regex` rule.
- Horizon runs one export at a time in production by default. Set `HORIZON_EXPORTS_MAX_PROCESSES` to run more.

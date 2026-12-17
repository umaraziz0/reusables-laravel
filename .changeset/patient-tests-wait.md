---
---

Test runs that use `RefreshDatabase` now wait for another run on the same testing database to finish, instead of rebuilding its tables mid-run and causing false failures.

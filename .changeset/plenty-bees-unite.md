---
reusables-laravel: patch
---

`composer setup` now installs agent skills with the latest skills CLI instead of 1.8.1, which could no longer restore the locked `ui-sdk` skill. Skills are no longer installed for the `pi` agent; setup targets Claude Code, Cursor, OpenCode and Codex.

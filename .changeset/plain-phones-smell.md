---
reusables-laravel: patch
---

`composer setup` now writes the Laravel Boost MCP config for Claude Code, Cursor, OpenCode and Codex, so agents in a fresh clone start with the Boost tools. In an existing clone without it, run `php artisan boost:install --mcp -n`.

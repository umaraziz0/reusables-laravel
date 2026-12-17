---
paths:
  - 'app/Http/Controllers/**'
  - 'routes/**'
---

# HTTP

## Named controller methods, not `__invoke`

Give every controller action a named method (`index`, `show`, `store`, ...), even when the controller has only one, and route to it as `[Controller::class, 'index']`. Do not write single-action `__invoke` controllers, so a second route can join the controller without renaming the first (enforced by ArchTest).

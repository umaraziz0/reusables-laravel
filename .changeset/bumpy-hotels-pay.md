---
reusables-laravel: minor
---

Add a themed `PieChart` component that shows shares of a whole.

- Draw a donut (the default) or a full pie with `variant`.
- Slices take the app's chart colours in row order; `colors` overrides them.
- The tooltip shows each slice's value and its share, for example "$6,300.00 (14.7%)".
- Rows with a missing, zero or negative value get no slice, and a chart with none left shows "No data".

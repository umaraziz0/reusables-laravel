---
reusables-laravel: minor
---

Add a ScrollArea component for regions that scroll on their own, with scrollbars that match the theme in place of the browser's. Scrolling stays native, so the wheel, touch, find in page and the keyboard work as before: a region with nothing focusable inside becomes a tab stop that scrolls with the arrow, Page and Home/End keys. Give it a fixed or a maximum height. Choose the vertical, horizontal or both axes, when the scrollbars show, edge fades that appear while there is more to scroll (set `--scroll-area-fade` to match a card or other surface), and a log mode that keeps new lines in view with a "Jump to latest" button. A new Scroll Area page in the components sidebar shows each of these.

The list in SearchSelectField, the mobile menu in SiteHeader and Table now scroll with it. A table wider than its container can be scrolled from the keyboard, and focus rings in the mobile menu are no longer cut off.

---
reusables-laravel: minor
---

Add an Image component that loads images lazily and reserves their space, so the page doesn't jump as they arrive.

- Set `priority` for an image that is visible when the page opens, so it loads right away.
- Pass `sources` to use different files from a Tailwind breakpoint up, each with its own dimensions. Phones can get a tall crop and desktops a wide one, and the browser downloads only the one it shows.
- Files are served as they are, without resizing.
- Images from the DigitalOcean Spaces CDN are no longer blocked by the Content Security Policy when `DO_CDN_ENDPOINT` is set.
- A new Image page in the components sidebar shows each option.

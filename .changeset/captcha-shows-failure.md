---
reusables-laravel: minor
---

`CaptchaField` now shows its own message when the Turnstile challenge fails in the browser, so pages only need to pass `:error="errors.captcha"`. The `error` event still fires. If your page already passes a message back from that event, you can remove that code. The widget is also centred horizontally.

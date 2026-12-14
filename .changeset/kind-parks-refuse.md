---
reusables-laravel: minor
---

Scalpel now scans production and staging servers every hour and emails DEV_EMAIL when it finds HIGH or CRITICAL intrusion evidence or cannot finish a scan. Each server sends one email per new set of findings and one when they clear. Superadmins can preview the email at /emails/scalpel-alert.

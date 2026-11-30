---
'vite-plus-inspector': patch
---

Take the page's colors from `@k8ordo/ui`'s design tokens instead of a copy kept in the page. The published `tokens.css` is embedded at build time, every color rule names a ui token, and `color-scheme` follows the OS or the pinned theme, so the browser draws scrollbars and form controls in the same scheme. Two grays and the subtle text color move to the values ui uses, and the page now answers `prefers-contrast: more` with ui's high-contrast values.

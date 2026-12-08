# React localization example

From this directory, run:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
pnpm exec playwright install chromium
pnpm test:e2e
```

Run browser setup with `--with-deps` in Linux CI. Keep browser smoke tests
distinct from the fast unit suite. Verify an installed app through its own
entry point where applicable; a Chromium test does not test native packaging.

The example binds i18next and react-i18next, starts from a saved language or
browser preference, falls back to English, updates the document language, and
persists the explicit locale. The three JSON catalogs are central and contain
English (en), Brazilian Portuguese (pt-BR), and Spanish (es).

`pnpm lint:translations` enforces alphabetical keys at every nesting level,
the same leaf keys as the English catalog, non-empty strings, and matching
default i18next interpolation variable names (independent of word order).
A translated feature with locale-specific plurals should add an explicit
plural-family rule rather than manufacture English plural keys for every
language. Format dates and numbers with the chosen locale; do not translate
user-authored content by treating it as an i18next key.

Reuse the app’s existing translation loader if present. Copy the catalogs,
rules and smoke example into the existing structure rather than replacing
the app’s runtime, routes or translation namespaces.

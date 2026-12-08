# TypeScript tooling starter

A tested starting point for maintained JavaScript/TypeScript applications and
tests. The sample runs on Node 24 with strict TypeScript, pnpm, and type-aware
ESLint. It does not add app dependencies, replace release jobs, or require a
framework rewrite.

## Start a repository

Copy the files in this directory, including the hidden files. Change the
package name. With Node 24 and pnpm 10.33.2:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
```

The check runs lint, TypeScript, dependency rules, tests, and a production compilation.
Run `pnpm deps:check` to reject unresolved imports, cycles, cross-feature imports and outward layer
imports. To make an inspectable graph:

```sh
pnpm --silent deps:graph > architecture.dot
dot -Tsvg architecture.dot -o architecture.svg # requires Graphviz
```

The graph rules expect opt-in feature folders under `src/features/<feature>/`.
Map them to a repo’s real boundaries before enabling them; bootstrap with a
reviewed debt list when migrating rather than disabling cycle checks globally.

The sample tests use Node's TypeScript stripping, ESM, and explicit `.ts`
imports. For an app that emits JavaScript, give the build its own tsconfig
or leave emission to the app's bundler. If an existing test framework already
works, keep it; these two sample tests are not a reason to adopt a second runner.

## Choose a TypeScript target

- **Node/API/CLI:** extend `config/tsconfig.node.json`. It uses NodeNext
  resolution, Node globals, and syntax the Node runtime can strip.
- **React/browser:** extend `config/tsconfig.browser.json`, include the
  app's TS and TSX source, and add each browser/tooling type explicitly.
  Keep the bundler's Node config in a separate TypeScript project if it
  needs Node globals. Retain existing React hooks/accessibility lint rules.
- **Mixed/monorepo:** keep one tsconfig per runtime/workspace. Run the real
  checks per workspace or via the repo's existing orchestrator. Do not put
  DOM and Node globals in the shared base just to suppress errors.

ESLint applies type-aware checks to files in a TypeScript project; include
new source and tests in the appropriate tsconfig. The JavaScript supplied here is limited to ESLint and dependency-cruiser
configuration, intentional tooling exceptions to avoid a loader dependency. Generated output is ignored.

## Adopt incrementally

1. Record commands that already protect the project, including build,
   integration, accessibility and packaging checks. Keep those commands and
   any required check names. Do not change branch protections to fit this
   template.
2. Add a baseline without replacing the existing configuration or lockfile.
   Keep supported runtime/package-manager pins when a repo cannot yet use
   these versions. Make any toolchain change an isolated PR with verified
   dependency and CI output.
3. Add strict coverage for one TypeScript feature; convert its JavaScript
   files and tests together. Keep legacy files in the existing lint scope
   until their slice migrates. Do not disable strict or type-aware lint
   globally to hide old errors.
4. Wire `pnpm check` into CI alongside existing checks. The sample uses
   a frozen lockfile without install scripts. If builds need native or
   generated artifacts, verify and explicitly configure the needed steps
   before adopting that install policy.
5. Verify a clean install, type check, lint, tests, and the application's real
   build. For React, keep shared translations for English (en), Brazilian
   Portuguese (pt-BR), and Spanish (es); test locale switching on a real
   feature instead of adding placeholder catalogs just for uniformity.

## Optional starting points

- [React and localization](variants/react/README.md): working i18next catalogs,
  translation lint, and a small desktop/mobile Playwright smoke test.
- [HTTP service boundary](variants/http/README.md): opt-in Axios adapter with
  Zod response validation. Static and offline apps do not need it.

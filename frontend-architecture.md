# React frontend architecture

Organize by feature. Keep domain decisions independent of rendering, validate
external data at the boundary, and use thin components that display state rather
than inventing it. This guide is independent of the host framework and deployment.

## Layers and allowed dependencies

A layer can depend on the layers it uses below it, never the reverse.

| Layer | Owns | Direct dependencies |
| --- | --- | --- |
| Entities | Runtime schemas, inferred types, invariants, transformations | Shared schemas and pure library helpers |
| Services | Stateless operations against a single API boundary | Entities and the shared HTTP adapter |
| Hooks | Queries, mutations, form state, and lifecycle orchestration | Services, entities and library adapters |
| Context | One feature interface composed from its hooks | Hooks, entity types and Context helpers |
| Components | Feature-aware controls, rendering and event wiring | Their own Context, entity types and shared UI |
| Pages | Providers and declarative loading/error/success composition | Components, Context and shared UI |
| Routes | URL mapping, outer providers and error boundaries | Public page entries and routing infrastructure |

For example, a reading-list feature can use `entities/book.ts`, `service.ts`,
`hooks/use-list-query.ts`, `store.tsx`, `components/book-row.tsx`,
`pages/ReadingListPage.tsx`, and a small route entry. Start with the layers you
actually need; don't introduce wrapper files with no responsibility.

## Worked example: load a reading list

Suppose the API sends a list of books with an ID, title and reading status.
The screen only needs those fields, so the entity parses that subset. The
service calls the shared HTTP adapter and parses the response before returning
it; an unexpected response is a service failure, not an empty list.

1. `use-list-query.ts` owns the query key and calls the service. For an
   account-scoped list, the account is part of the key so different accounts
   cannot share cached data accidentally.
2. `store.tsx` exposes the query result and permitted actions instead of
   copying the books into another state variable.
3. The page mounts the provider and chooses between loading, error and
   success. An empty list is a valid success state. The book row renders the
   translated status label and wires events to the feature Context.

If a filter only changes what is visible within the loaded list, keep its
selection local and derive the visible rows in a pure function. If the API
filters or paginates, include those parameters in the query key instead.
A service test should reject a malformed response; a workflow test should
distinguish a valid empty list from that failure and verify that changing
accounts does not display the previous account's books.

## Rules

- Use strict TypeScript and infer boundary types from Zod schemas. Parse external
  responses before they reach a UI. Put domain validation and derived rules in
  entities or pure domain functions, not in components.
- Each service uses the shared transport, owns no UI or persistent state, and
  returns a documented typed result or error. Keep client configuration out of
  features. Use TanStack Query for asynchronous server state and React Hook Form
  for substantial forms; don't maintain two caches for the same data.
- Keep pure transformations separate from React lifecycle code. Context composes
  hooks, not raw services, and isn't another cache. Components read their own
  Context and use shared primitives; pages mount providers instead of drilling
  their data. Compose independent features at an outer boundary; don't import
  one feature's internals into another.
- Centralize user-facing translation keys with i18next and react-i18next.
  Keep general strings in global locale catalogs; shared UI primitives may
  colocate their own namespace. Use English, Brazilian Portuguese, and Spanish.
  Use locale-aware dates and numbers, and test translated validation and
  accessible names. Preserve intentionally authored content in its language.
- Use snake_case for feature folder names, PascalCase for TSX pages, and
  kebab-case for other files. Keep module exports narrow and names descriptive.
- Test data validation, service contracts, real hook/state transitions and
  meaningful UI workflows. Prefer colocated tests; don't test that a library
  behaves as documented. Preserve current routes and outputs while migrating a
  feature; refactor one tested slice at a time.

## State machines and invariants

Document any workflow with meaningful transitions or effects, such as a form
that saves asynchronously, a multistep enrollment, or switching accounts.
Colocate the diagram or transition table with the feature and link its tests.
Record the initial and terminal states, event names, guards, effects, error and
cancellation paths, and which layer owns each behavior. Keep query lifecycle
state in the query library rather than duplicating it in Context.

Example: an editor tracks `editing → saving → saved`, with `save_failed`,
`conflict`, and `closed` as distinct outcomes.

| State | Event and guard | Next state | Effect |
| --- | --- | --- | --- |
| Editing | Submit valid values | Saving | Send one mutation with the displayed revision |
| Saving | Response for active request succeeds | Saved | Apply the returned server state |
| Saving | Conflict for active request | Conflict | Keep edits, fetch latest data, offer explicit resolution |
| Saving | Transport fails | Save failed | Keep edits; show whether the outcome is known |
| Saving | Account or route changes | Closed | Abort if possible and ignore late responses |
| Save failed | Retry confirmed safe, with same intent | Saving | Retry using the existing operation key, if supported |

List invariants separately. Here, an invalid form never triggers a request;
only one save is active per form; unsaved edits survive a recoverable error;
and a response from a previous account or editor cannot change the current
screen. Tie each invariant to a test. Test event sequences and denied transitions,
not internal React or query-library implementation details.

Prefer a typed discriminated union or a reducer when boolean flags allow
impossible combinations. Keep accessibility effects explicit: when focus moves,
what is announced, and how users recover from a failure. A state machine
library is optional; the specification and tests are not.

## TypeScript adoption

Use strict TypeScript for all maintained JavaScript application code, including
tests. Use `.tsx` only for JSX. Migrate existing JavaScript in tested slices;
quarantine tooling that demonstrably cannot run TypeScript, document the reason,
and avoid using that exception for application logic. Generated output is not
the source of truth.

## Translation lint

Keep translation keys alphabetized at every nesting level. CI verifies that
English, Brazilian Portuguese, and Spanish have identical message keys and
interpolation placeholders. Do not silently use fallback strings to hide a
missing translation. Format dates and numbers with the selected locale.

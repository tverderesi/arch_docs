# Backend architecture

Keep business behavior independent of HTTP, GraphQL, databases and providers.
Organize by feature, not by a global pile of controllers or repositories.
Preserve observable contracts while migrating existing code.

| Layer | Owns | Allowed dependencies |
| --- | --- | --- |
| Domain | Entities, value objects, invariants and domain errors | Pure language and common value types |
| Application | Use cases, transaction boundaries and narrow ports for storage, clock, mail and external integrations | Domain and application-owned ports |
| Infrastructure | Database/provider adapters, queries, mapping and durability | Application ports, domain types and external libraries |
| Delivery | Request parsing, principal verification and response/error mapping | Application entry points and transport libraries |
| Composition root | Configuration, validated environment, adapter wiring and start/stop | All layers, solely to connect them |

For a reading list, a delivery handler verifies the actor and validates a request.
An application use case decides which owned book can change, a domain rule checks
the transition, and an infrastructure adapter performs the scoped atomic write.
Tests can instantiate the same use case with an in-memory port. The domain never
sees a request, an ORM document or a status code.

## Rules

- Pass a verified actor, never trust an owner/role chosen by the caller. Enforce
  permissions in the use case and scope queries in the adapter. Keep public
  errors stable and never log secrets, authorization headers or record contents.
- Validate structural inputs at entry. Enforce domain invariants and state
  transitions independently. Map expected failures to safe public error codes
  at delivery; translate end-user wording at the UI boundary where possible.
- Put concurrency, idempotency and transaction ownership in the use case and
  implement atomicity in adapters. Keep narrow capability-specific ports, not
  generic wrappers that leak query language or all database methods.
- Compose dependencies once. Migrations, destructive operations, background
  workers and credential provisioning are separate deployment steps, not side
  effects of importing a module or starting a public endpoint.
- Test pure invariants, use-case authorization with fake ports, integration with
  a disposable database, HTTP/schema contracts, and retry/recovery cases.
  Characterize old behavior before extraction; deploy changes incrementally.

## Example: reserve an item

A client submits an item ID, a revision and an operation key. The delivery
adapter checks the request shape and verifies the session, then calls
`reserveItem(actor, command)`. It does not infer ownership from supplied
JSON and it does not call the database directly.

The application loads a record within the actor’s organization, applies the
domain transition, and commits the result through a narrow port. Define the
port in the application layer. The database adapter performs the compare and
set, records the result for idempotent retries, and commits any outgoing
event in the same transaction where the chosen storage allows it. An outbox
worker sends that event after commit; the domain rule never sends email or
publishes events itself. Map expected domain errors to stable response codes at
delivery and keep infrastructure error details out of public responses.

### Walk through a race and a retry

Two authorized callers read the same available item at revision 7. Both
commands pass the domain transition against that snapshot. That check explains
whether the transition is valid, but it cannot arbitrate the race. The adapter
commits a write only if the item still belongs to the organization and still
has revision 7. One write advances the revision; the other returns a conflict.
Do not turn the conflict into a success or retry against a newer revision on
the caller's behalf.

Now suppose the winning write commits but its response is lost. If that
caller retries the same command with the same operation key, authenticate and
authorize the retry before looking up its recorded result. Return that result
before treating the original revision as stale. The same key with different
command data is a conflict. Where the write and outbox row are transactional,
replaying the result does not create a second row; if the worker can deliver
the row more than once, the consumer still handles duplicate delivery.

Test the transition with plain domain values, and test denied access with a
fake port. Use disposable storage for the two-writer race and for a retry
after a committed write: assert one revision advance, the original outcome on
replay, and one persisted outbox row. A delivery test checks that the loser
gets the documented public conflict without database details.

## State machines and invariants

Document every durable workflow with a transition table or diagram adjacent to
its feature. Name the initial and terminal states, events, guards, authorized
actors, effects, and rejected transitions. State which transitions are atomic.
Specify replay, timeout, conflict, cancellation, and recovery behavior. Keep
transient delivery states separate from durable domain states.

| Current state | Event and guard | Next state | Required effects |
| --- | --- | --- | --- |
| Available | Reserve by an authorized member at the current revision | Reserved | Record owner, operation key and new revision atomically |
| Reserved | Release by owner or authorized operator | Available | Clear reservation and advance revision |
| Reserved | Confirm by owner at the current revision | Confirmed | Record confirmation and enqueue a durable notification |
| Any | Same operation key and same command with a recorded outcome | Unchanged | Return the recorded outcome; do not emit a second event |
| Any | Stale revision, reused key with different data, or denied transition | Unchanged | Return the stable conflict or authorization result |

Write invariants as statements independent of a handler. In this example:
an item has at most one active reservation; one organization cannot affect
another’s records; revisions advance only on committed changes; a replay never
duplicates a notification; no event may be sent for a failed transaction. For
each invariant, record which layer enforces it and a test that would fail if
it were violated. Test two concurrent writers, replay after an unknown outcome,
and stale or forbidden transitions. Keep the documentation updated when the
workflow changes; comments listing enum values are not a state-machine spec.

## Security and operations

- Validate identity at the transport boundary and authorization at the use case.
  Use restrictive queries in the adapter as defense in depth. Return a consistent
  result for missing and unauthorized resources when existence is sensitive.
- Define a transaction boundary before coding a write path. Scope operation keys
  to the actor and use case, distinguish new attempts from retries, and make
  consumers idempotent if the queue can deliver more than once. Avoid holding a
  database transaction open while calling an external provider.
- Bound workload, use explicit timeouts, and classify errors as retryable,
  rejected, conflicting or unknown. Retry only when it is safe. Use structured
  correlation IDs and metrics without putting secrets or personal data in logs.
- Document data ownership, retention, migration and rollback. Test restoration
  against disposable fixtures. Do not run destructive migrations automatically
  on application startup or reintroduce removed data during rollback.

## Refactor checklist

1. Capture existing public contracts and add characterization tests for one use case.
2. Extract the domain transitions and document states and invariants.
3. Define the smallest application ports and migrate one delivery entry point.
4. Test the real adapter with disposable storage, including concurrency and failures.
5. Verify backwards compatibility and deployment. Remove the old path only after
   the new path is proven. Avoid changing infrastructure and business behavior in
   the same rollout unless the change requires it.

## JavaScript runtimes

Use strict TypeScript for all maintained application code and tests running on a
JavaScript runtime. Treat generated JavaScript as build output. Any tool that
requires JavaScript syntax in an entry file or config must be documented and kept
free of domain behavior. Native or non-JavaScript backends retain their language.

## API documentation

Every supported API needs a discoverable contract. For REST, use OpenAPI to
cover operations, schemas, authentication, errors, pagination and examples. For
GraphQL, document fields and arguments in the schema, and provide example
operations, error semantics and authorization notes. Use the real schema or a
generated artifact rather than writing two competing sources of truth.

At minimum, document the current interface and verify a representative operation.
Where the tooling supports it, have CI detect schema drift or incompatible
changes; test denied access and stable error behavior. Do not add an API spec
to an app without an API.

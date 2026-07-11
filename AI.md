# AI Usage Report

## Overview

This report describes how AI assistance (Claude Code) was used to build the authentication module, and the engineering judgment applied on top of it. AI acted as a fast pair-programmer for scaffolding and review — not as an authority. Every unit it produced was read, questioned, and where necessary redirected before it entered the codebase. The emphasis below is on the decisions that shaped the result and how they were validated, rather than on the mechanics of prompting.

## Project Architecture

An npm-workspaces monorepo with two apps.

**Backend — NestJS + MongoDB (Mongoose):**
- Feature modules with strict layering: controller → service → repository → schema. Repositories share a generic base; services never touch the ODM directly.
- Stateless JWT auth, but the token is delivered as an **httpOnly cookie** rather than a bearer header, with a single protected endpoint that also serves as the client's session-resolution call.
- Cross-cutting concerns are global and uniform: request validation, a consistent success/error response envelope, API versioning, and generated OpenAPI docs.
- All configuration flows through one typed config service; no environment access is scattered through the code.
- Per-IP rate limiting, applied broadly with a stricter limit on the credential endpoints.

**Frontend — Next.js (App Router) + TypeScript:**
- Redux Toolkit for state; all server interaction goes through async thunks and a single cookie-aware HTTP client, so the session cookie round-trips automatically.
- Atomic-design components with a reusable reactive-validation hook shared by both auth forms, including a live password-requirements indicator.
- A unit/integration test suite (validation, state, service layer, components, and a page-level flow).

**DevOps:** multi-stage container builds per app, Compose for local orchestration, and a Git Flow branching model.

## How AI Was Used

AI was applied in four modes, in rough order of value:

1. **Scaffolding** — low-risk boilerplate: DTOs, module wiring, strategy skeletons, reducers, test structure.
2. **Review and critique** — auditing for layering violations, dead code, weak security defaults, and inconsistent typing, then judging which findings warranted action.
3. **Constrained refactoring** — where the *shape* of a change (centralize, separate, deduplicate) mattered more than typing it out.
4. **Failure diagnosis** — turning opaque runtime and build errors into root causes.

Where AI's default was weaker than the right answer, it was overridden — see Engineering Decisions.

## Engineering Decisions

- **Architecture defined before generation.** Module boundaries, layering, the response envelope, and centralized configuration were decided up front and handed to AI as constraints, so generated features slotted into a known shape instead of each inventing its own.
- **httpOnly cookie over `localStorage` for the token.** The reflexive answer is `localStorage`; it was rejected because a token there is readable by injected scripts. The cookie choice was made deliberately, accepting its follow-on costs (explicit credentialed-CORS origin, a server round-trip for session state) in exchange for a smaller XSS surface.
- **Single source of truth for configuration.** Every tunable lives in one config service with safe defaults; values that depend on each other are *derived*, not configured independently, so they cannot drift.
- **Boundaries by concern, not convenience.** User-profile reads belong to the user domain, not the auth service, keeping credentials/tokens separate from user data and ensuring the profile endpoint reflects live state rather than stale token claims.
- **Protection scoped to the real threat.** Rate limiting is strict only on the credential endpoints; ordinary traffic is unaffected, and the client sees a human-readable limit message rather than a library internal.
- **Explicit types over inline shapes.** Ad-hoc object annotations were replaced with named interfaces so intent is discoverable and reusable.

## Effective Prompts

A good prompt to a coding agent carries what a good ticket carries: context, constraint, and a definition of done, while leaving the implementation to the agent. The prompts below follow that shape — first to stand the project up, then to harden it — each with its rationale and the human follow-up.

### Bootstrapping

**Skeleton and cross-cutting concerns first**
> "Scaffold the monorepo and, in the backend, establish conventions before any feature: feature-module layering (controller → service → repository), a global validation pipe, a uniform success/error response envelope, API versioning, and generated API docs. Read infrastructure config from the environment, not hardcoded values. Skeleton only — no features yet."
- *Why:* fixing conventions before features means every later module inherits them instead of re-deciding.
- *Value / follow-up:* a coherent baseline every endpoint got for free; verified the envelope and docs were applied globally before building on top.

**Choose the dependency stack deliberately**
> "Before writing auth code, recommend the standard, well-maintained libraries for token handling, auth strategy, password hashing, validation, and API docs on this framework version — justify each against alternatives, prefer first-party packages, keep the surface small, and flag anything with native bindings or install pitfalls."
- *Why:* pick boring, well-supported libraries on purpose rather than accumulate whatever the agent reaches for first.
- *Value / follow-up:* a justified stack; versions pinned to the framework major and peer-compatibility checked before locking. The native-bindings flag later proved relevant to a container build issue. The same deliberate call was made for the frontend test tooling.

**Feature spec in a single pass**
> "Implement the auth feature end-to-end within the existing layering — the full set of endpoints, the user schema, the exact field-validation rules, password hashing, token issuance as an httpOnly cookie, and the invariant that the password hash never appears in a response."
- *Why:* handing over the complete contract at once keeps the feature internally consistent rather than assembled from partial asks.
- *Value / follow-up:* a working module with the security-sensitive choices baked in; reviewed the generated schema and tightened the sanitized response so it's constructed explicitly rather than spread from the document.

**Client built around the same auth decision**
> "Build the auth pages and a protected landing page that resolves the session on load via the profile endpoint (the cookie is httpOnly, so the client can't read the token). Route all calls through one credential-carrying HTTP client and mirror the backend's validation rules on the client."
- *Why:* stating the cookie-driven session model explicitly keeps client and server aligned on one auth decision.
- *Value / follow-up:* the pages, state slice, and service layer wired to the real contract; validated by driving the running app through the full flow in a browser.

### Hardening and refinement

**Layering audit (read-only)**
> "Audit the modules against the intended layering. Flag controllers holding business logic, services issuing raw ODM calls, or repositories depending on services. Report with locations; change nothing yet."
- *Why:* a read-only audit with explicit rules catches erosion early without premature edits.
- *Value / follow-up:* confirmed the boundaries held; re-verified independently rather than trusting the summary, and removed a redundant normalization the schema already guaranteed.

**Design a latent bug out of the session endpoint**
> "The profile endpoint returns decoded token claims, which won't reflect fields added after a token is issued. Move the profile read into the user domain and have the auth strategy delegate to it."
- *Why:* names the latent staleness bug and the desired boundary, making the change structural rather than cosmetic.
- *Value / follow-up:* a clean domain split with the read happening per request; profile types relocated to the user domain.

**Centralize configuration as a design pass**
> "Consolidate all environment access into one typed config service — nothing reads the environment directly elsewhere. For each value, tell me whether it's a required variable or a safe default, and flag anything that should be derived rather than configured independently."
- *Why:* the "nothing elsewhere" constraint plus the "derived vs configured" question turns a mechanical move into a design decision.
- *Value / follow-up:* one config surface; surfaced a value that should be derived from another to prevent drift; confirmed no stray environment reads remained.

**Decide the security tradeoff before coding**
> "Before implementing, compare httpOnly cookie vs localStorage for the token in this SPA-plus-API setup — the XSS/CSRF and CORS implications — recommend one, then implement it including the CORS change and how the client learns it's authenticated."
- *Why:* requesting the comparison first forces an explicit security decision instead of the default.
- *Value / follow-up:* the cookie approach with its downstream work enumerated up front; verified the cookie flags and the authenticated/unauthenticated responses end-to-end.

**Reactive validation as a specified interaction**
> "Make the auth forms validate reactively: errors after blur, clearing live as the user corrects them; a per-keystroke password-requirements indicator; submit disabled until valid. Client rules must mirror the backend and live in one shared source."
- *Why:* the interaction model and single-source-of-truth constraint are exactly where a naive version would duplicate rules.
- *Value / follow-up:* a shared validation hook and indicator driven by one rule set; confirmed the client rules match the backend.

**Scope protection, hide the internals**
> "Add rate limiting: a lenient default plus a stricter limit on the credential endpoints only, driven from config, with the library's raw limit message replaced by a user-facing one. Add a test proving the limit triggers."
- *Why:* protection belongs on the brute-force surface, and internal exception strings shouldn't leak to users.
- *Value / follow-up:* scoped throttling with a test asserting the limit boundary; adjusted the existing suite so production limits didn't constrain it.

**Root cause, not workaround**
> "The container build fails on a native-binding error from a build dependency. Diagnose the root cause before changing anything — no force-reinstall that masks it."
- *Why:* forbidding the easy workaround pushes toward the actual cause.
- *Value / follow-up:* identified a base-image/native-binding mismatch, fixed at the image level and isolated on its own branch.

**Propagate a decision consistently**
> "We named the inline object types in the backend; do the same sweep on the frontend — anonymous shapes in signatures, casts, and props — with no behavior change."
- *Why:* propagates an existing decision with a clear guardrail.
- *Value / follow-up:* the remaining anonymous shapes named; type-check and lint clean, diff confirmed types-only.

## What Was Reviewed or Modified

Not everything AI produced was accepted as-is. The interventions clustered into a few kinds:

- **Correctness papercuts** — a duplicate schema index warned about at boot, and a compile-time type mismatch resolved with a narrow, commented cast rather than by loosening surrounding types.
- **Tests that couldn't fail** — assertions against a renamed field and against a non-existent element role; rewritten to test the real thing.
- **Redundancy with intent** — a normalization already guaranteed by the schema was removed, while a superficially similar one at query time was deliberately kept (schema-level normalization applies to writes, not query filters).
- **Dependency hygiene** — an installed-but-unused library removed to keep the surface honest.

## Verification Process

Verification went beyond "it compiles":

- **Static** — type-checking, linting, and production builds on both apps.
- **Unit / integration** — backend service, repository, and cross-cutting tests; frontend validation, state, service, component, and a page-level flow test with mocked navigation and network.
- **End-to-end** — API specs against a real database exercising the full auth flow, including a dedicated rate-limit boundary test.
- **Real-app run** — the running stack driven through the full user journey (sign up → session persists across reload → log out → sign back in) with the UI inspected visually. This is what caught a styling regression that no type check or unit test would surface — a class of bug only a real browser reveals.

## Reflection

AI compressed the boilerplate and review-checklist work, which freed attention for the decisions that mattered: the token-transport tradeoff, the configuration and boundary refactors, and scoping protection to the real threat. Its weak spots were predictable — it defaulted to the less secure storage pattern, produced tests that couldn't fail, and could not see a rendering bug that only a running browser surfaced. The consistent lesson: AI is most valuable when pointed at a *constraint* ("centralize this," "separate this concern," "find the root cause") rather than an open-ended "generate," and when its output is trusted only after the system has been run, not merely read. The remaining gaps are known and deliberate: a single long-lived token with no refresh rotation, in-memory rate-limit storage that would need shared storage to scale horizontally, and a signing secret that must come from a secret manager in any real deployment.

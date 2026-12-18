---
name: house-style
description: Refactor explicitly named files in live-attendance-ws to match the repository's TypeScript conventions while preserving behavior and limiting edits to those paths. Use for /house-style requests with one or more file paths.
---

# House style

Accept one or more explicit file paths after the skill name. Resolve relative paths from the repository root and support quoted paths containing spaces. Ask for a path if none is supplied. Report missing paths or directories instead of expanding them into target files. Edit only the existing files explicitly named by the user.

```text
/house-style backend/src/routes/auth.routes.ts
/house-style backend/src/routes/auth.routes.ts backend/src/schemas/class.schema.ts
```

Inspect the target files and relevant peers under `backend/src/controllers`, `middleware`, `routes`, `schemas`, `state`, `types`, and `websocket` (all relative to `backend/src`). Read dependencies and callers as needed to confirm contracts. Use the closest clear peer for each file's role. Where peers disagree on incidental formatting, prefer a consistent convention from that layer and keep the diff focused.

- Controllers and middleware use typed Express arguments, early returns for failed checks, and direct status/JSON responses. Use `class.controller.ts` and `role.middleware.ts` as spacing and layout examples.
- Routes create a local `Router()`, register handlers directly with middleware in execution order, and default-export the router. Use `student.routes.ts` for layout.
- Schemas use named exports of Zod objects. Use `auth.schema.ts` as a guide for spacing and wrapping fluent validators.
- State uses named types and interfaces, private module state, and small named accessors. Follow `attendance.state.ts`. Preserve the optional Express request fields in `express.d.ts`.
- WebSocket code uses local interfaces for connection data and keeps connection checks and event handling in the existing server flow. Follow `websocket/server.ts` and preserve the event protocol.

Match local naming, imports, whitespace, and control-flow patterns where the result is behaviorally equivalent. Preserve public names and types, route paths and middleware order, request validation and messages, response shapes and status codes, state transitions, WebSocket events, and side-effect order. Leave any refactor that would require an edit outside the target list for a separate request.

Review the initial working-tree status and target diff before editing. Afterward review the diff and status against that baseline, including pre-existing changes. Use checks that do not write to other files. Report the paths edited and the checks run.


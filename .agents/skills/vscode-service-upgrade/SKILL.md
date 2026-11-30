---
name: vscode-service-upgrade
description: 'Upgrade all monaco-vscode-api internal VS Code services after a VSCode version bump, including session services. Use when missing-services.ts breaks due to service interface changes, when new registerSingleton services must be added, and when web/common/browser service-override modules must be updated.'
argument-hint: 'Target VSCode ref or upgrade context (optional)'
user-invocable: true
disable-model-invocation: false
---

# VSCode Service Upgrade

## What This Skill Produces
- A fully updated `src/missing-services.ts` aligned with current VSCode service interfaces.
- New services introduced between two VSCode refs, wired into this library for web builds.
- Updated `service-override` modules that dispatch real VSCode implementations for newly added services.
- Updated `src/services.ts` exports for all newly introduced service identifiers.
- A user-confirmed fixup of the corresponding commit in `../vscode`, followed by a user-performed patch re-export, when a required real VSCode implementation is not exported upstream.
- Mandatory dual wiring for each added service:
  - a fake implementation in `src/missing-services.ts`,
  - the real implementation in the relevant `src/service-override/*.ts` module.
- Validation signals that unsupported stubs are explicitly marked and type-safe.

## When To Use
- After updating `config.vscode.ref` in `package.json`.
- When TypeScript errors indicate service interface drift in `src/missing-services.ts`.
- When upstream VSCode added service singletons and this project now misses overrides.

## Inputs And Assumptions
- Repository root is the current working directory.
- Upstream VSCode source is located at `../vscode`.
- Built/transformed VSCode sources exist under `./vscode` where service identifiers were split into `*.service.js` next to original modules.
- All existing service integrations must be updated, including session services and their fake implementations, overrides, and exports.
- New services in web, common, and browser layers are in scope, including those under `vs/sessions`. A session path is not a reason to exclude a service.
- New services available only in electron, electron-browser, electron-sandbox, node, or other non-web layers are out of scope.

## Procedure
0. Run preflight dependency sync first (mandatory).
- Before any ref analysis or code migration, run:
  - npm run update-vscode-dependencies && npm i
- Do not continue until this command succeeds.
- Also sync Node runtime config used by this repo:
  - update `mise.vscode.toml` so `tools.node` matches the Node version from the VSCode `.nvmrc` used for the upgrade source.

1. Resolve refs and scope.
- Read the new ref from `package.json` at `config.vscode.ref`.
- Determine previous ref from git history of `package.json` (for example: `git log -p -- package.json`, then extract prior `config.vscode.ref`).
- Include all existing integrations and all newly added web-compatible services in `common` and `browser`, including `vs/sessions`.

2. Update missing-services first.
- Open `src/missing-services.ts` and align every fake service implementation with current interface signatures, including session services. Update moved imports and remove registrations for identifiers removed upstream.
- For methods and fields that are straightforward: implement a minimal functional behavior.
- For methods and fields that are too complex or not meaningful in this runtime:
  - use `unsupported` implementation,
  - add the `@Unsupported` annotation.
- Ensure every method declaration is typed by the interface member type pattern so future removals/renames fail at compile time.
- Keep conventions already used in this file (naming, ordering, decorators, helper usage).

3. Discover newly registered services upstream.
- In `../vscode`, diff old and new refs and list newly registered singletons.
- Preferred command pattern:
  - `git diff <oldRef> <newRef> -G'register\w*Singleton\('`
  - The pattern also matches helpers that wrap `registerSingleton`, such as `registerEditorWindowSessionsSingleton`.
  - Services registered through such a helper need explicit overrides like any other service: rollup (`rollup/tools/vscode.ts`) strips every `registerSingleton(...)` call from VSCode code, including the one inside the helper.
- Cross-check by listing service identifiers newly declared between refs (`createDecorator` / `refineServiceDecorator`), and verify how each one is provided upstream. Some are provided outside the singleton registry, for example `serviceCollection.set(...)` in a workbench's `initServices`.
- Filter findings:
  - keep services defined in `common` or `browser`, including session services,
  - ignore entries available only in `electron`, `electron-browser`, `electron-sandbox`, `node`, and similar non-web layers,
  - distinguish moved registrations from genuinely new services and update existing wiring for moves.

4. Add new services to this library.
- Introduce missing service identifiers/imports based on transformed modules in `./vscode` (`module.js` and sibling `module.service.js`).
- For each newly in-scope service, first add a fake implementation in `src/missing-services.ts` using the same decision rules from Step 2.
- Then wire the same service into every relevant `service-override` module, including session overrides. Update existing overrides and public exports for moved or removed services.
- In `service-override` modules, use the actual VSCode implementation (not a fake fallback) whenever available and compatible with web scope.
- If the actual implementation class is not exported by its VSCode module:
  - never edit `vscode-patches/0011-feat-export-some-classes-and-make-some-methods-acces.patch` by hand,
  - stop and ask the user to export the class in `../vscode`, fix up the commit corresponding to that patch, and re-export the patch series,
  - do not continue until the user confirms that the fixup and patch re-export are complete,
  - then regenerate/reinstall the transformed VSCode sources so the export is available under `./vscode`,
  - import the class normally and register it with a `SyncDescriptor` in the relevant `service-override` module.
- Never work around a missing class export with side-effect imports, singleton-registry inspection, descriptor capture, or a duplicate local implementation.
- Export every newly added service identifier from `src/services.ts`.
- Do not consider a service migration complete unless both sides are implemented: fake in `missing-services.ts` and real in `service-override`.

5. Validate changes.
- Run type/lint checks for touched files.
- Run unsupported coverage check:
  - `npm run check-unsupported-decorator`
- Ensure no unsupported fallback is left without `@Unsupported`.
- Ensure all interface-typed methods compile.

## Decision Rules
- Implement vs unsupported:
  - Implement if behavior is deterministic, low-risk, and feasible in browser runtime.
  - This skill uses a pragmatic default: do a minimal implementation for simple web-safe behavior, and reserve `unsupported` for complex or runtime-incompatible behavior.
  - Mark unsupported if behavior depends on desktop-only capabilities or heavy runtime coupling. Session services follow the same implement-versus-unsupported rules as other services.
- Add service override vs skip:
  - Add when service is registered upstream in web-relevant layers and used by bundled code.
  - Skip when service exists only in non-web layers.
  - Keep override-module coverage checks generic (do not require a fixed hardcoded module list).
- Missing implementation export:
  - ask the user to export the class and fix up the corresponding commit in `../vscode`, then re-export the patch series,
  - never modify the generated patch file manually,
  - wait for explicit user confirmation before continuing,
  - do not introduce runtime registration hacks.

## Completion Checklist
- Preflight dependency sync completed successfully:
  - npm run update-vscode-dependencies && npm i
- Node runtime sync completed:
  - `mise.vscode.toml` `tools.node` matches the Node version from VSCode `.nvmrc`.
- `src/missing-services.ts` updated before any other service migration work.
- Every newly added service has both:
  - a fake registration in `src/missing-services.ts`,
  - a real registration in a relevant `src/service-override/*.ts` module.
- Every newly added service identifier is exported from `src/services.ts`.
- Every new/changed member follows interface-member typing convention.
- Every unsupported member uses both `unsupported` and `@Unsupported`.
- New upstream services between refs are reviewed and triaged by runtime layer, not excluded for belonging to sessions.
- Discovery covered newly declared service identifiers, not only singleton registrations.
- Existing service integrations, including session services, are aligned with current interfaces and module paths.
- Relevant `service-override` modules include all newly in-scope services, including session services.
- Every real implementation used by an override is imported directly; any missing upstream export was added by a user-confirmed fixup in `../vscode` and patch re-export.
- Generated patch files were never edited manually by the agent.
- No side-effect import or singleton-registry inspection is used to recover a non-exported implementation.
- Required validation commands pass:
  - `npm run check-unsupported-decorator`
  - `npm run build`

## Suggested Prompt Examples
- `/vscode-service-upgrade upgrade services after vscode ref bump from 1.123.0 to 1.124.0`
- `/vscode-service-upgrade update missing-services.ts and add new browser/common services`
- `/vscode-service-upgrade find registerSingleton additions and wire service-overrides`

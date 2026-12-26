# Signature equipment

Open Mister Till's garage with G or Y. The Signature row selects one action per build. All three assemblies
remain visible. Switch forms with F or X to compare the action, warning and cost on both sides of the flip.
Every fighter starts with Crest. Finish two rivals as that fighter to earn Relic, or six to earn Discipline.
A locked selection previews the model and saves Crest. The yard and matches always use the saved selection.

In either form, press Z or hold the brake/aim trigger and click the super stick. Release the stick to let go.
The cooldown runs across both forms. An interrupted commitment still costs turbo and cooldown. A heavy blow
can break a socket. Recover its pieces or salvage loose scrap. A new life restores all three assemblies.

## Adding and testing a signature

* Register three sockets in `src/config/signature.js`. IDs must be unique across signatures, props and shared parts.
* Register an action under the same ID in `src/signature/registry.js`. See `signature.js` for lifecycle hooks.
  Use the existing controller command. Keep targeting and resource checks in the simulation.
* Register the assembly in `src/garage/signature.js`. Provide both attachment frames, a deployed pose, at least
  one breakable piece and a visible broken state. Shared inventory and signature sockets are independent.
* Run `node tools/test-signatures.mjs` for ownership, save recovery, damage, repair, attachments and action hooks.
  Run `node tools/test-parts.mjs` for shared parts. These tests validate attachment data, not geometric clearance.
  Inspect every deployed pose and the transform in the garage before approving a change.

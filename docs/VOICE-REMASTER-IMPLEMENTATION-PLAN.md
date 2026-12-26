# Rustfang — Voice Remaster & Fictional Radio Implementation Plan

IDE entry point for the complete repository-audited voice and radio production plan.

**Original audit:** `1635653a2844f4ca3a3e9f01a78d479fef5f1046` (December 25, 2026).
**Documentation handoff base:** `b89bfcddf8f84b086cf319c450ad7a3b3839a98b`.

## Mandatory scope and workstation profile

Every synthetic voice is in scope, including existing and new DJ links, fictional ads,
announcers, dialogue, combat vocals, NPCs, cinematics and miscellaneous/radio speech.
No cloud generation or runtime ML; target the desktop RTX 3060 12 GB with offline models.
**Read parts 7–11 first**, then the full original plan. Their coverage, hardware and automation gates take precedence.

## Read in order

1. [A–D: audit, toolchain, setup, and source inventory](voice-remaster/01-audit-toolchain-inventory.md)
2. [E–F: voice design, character direction, mastering and quality checks](voice-remaster/02-voice-direction-mastering.md)
3. [G–H: job manifest, conversion, approval and safe publishing](voice-remaster/03-batch-and-approved-publishing.md)
4. [I–J (part 1): procedural integration, DJ links and fictional commercials](voice-remaster/04-runtime-and-radio-content.md)
5. [J (part 2): multi-speaker skits, scheduler and radio transport](voice-remaster/05-radio-skits-scheduling-transport.md)
6. [K: tests, release gates, implementation phases and limitations](voice-remaster/06-tests-and-execution-order.md)
7. [L: complete voice coverage matrix, discovery and enforceable release gate](voice-remaster/07-complete-voice-coverage.md)
8. [M: RTX 3060 local-only production profile, smoke tests and fallback](voice-remaster/08-rtx3060-local-production.md)
9. [N: automated dependency installation and pinned GitHub/model registry](voice-remaster/09-automated-dependencies.md)
10. [O: unattended whole-corpus batch, deterministic jobs, resume and review](voice-remaster/10-unattended-voice-batch.md)
11. [P: one-command orchestration and adapter contracts](voice-remaster/11-one-command-orchestrator.md)

Machine-readable source lock: [dependencies.json](voice-remaster/dependencies.json). Copy into
`tools/voice/dependencies.json` during IDE implementation. All thirteen source revisions are pinned.

All original implementation text, code, repository links, tests and caveats are preserved in these
first six sequential documents. Parts 7–11 add mandatory requirements and reference code. They are split to satisfy the 299-line limit in `tools/check.mjs`.

## IDE execution instructions

- Read all eleven files before making changes; use part 6 and stricter gates in parts 7–11.
- Implement automatic source/dependency bootstrap, catalog import, job compilation, resumable queue,
  local audition report and one-command workflow. No individual rendering commands for the owner.
- Default install is the full required local production stack; optional competing engines remain isolated
  and only enabled after qualified local installation. Review rights and output digests in bulk.
- Re-audit the current checkout, including private local audio and any locally installed radio
  implementation, before changing interfaces. The original audit predates this documentation commit.
- Preserve gameplay and source recordings; stage replacement speech offline and publish only
  explicitly approved, rights-cleared assets. Keep model dependencies outside the shipped game.
- Implement every discovered synthetic voice; require 100% approved and tested coverage, not just
  example scripts or procedural slots. Preserve existing music, real presenters and credits.
- Prove the pipeline runs offline on the 12 GB RTX 3060 using the measured memory and fallback
  profile. Do not report GPU inference, VRAM, quality or FPS as verified until tested locally.
- Keep changes modular; run the repository checks and the plan's unit, integration and in-game
  tests. Do not treat the documentation examples as already installed or as evidence of a game run.
- Related existing documentation: [Sounds](SOUNDS.md), [Music](MUSIC.md),
  [Radio expansion](RADIO_EXPANSION.md), [Radio volume 2](RADIO_VOLUME_2.md).

This commit delivers the plan only. No game source, sound assets, radio assets or dependencies
are modified by the handoff.

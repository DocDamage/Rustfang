# Rustfang — Voice Remaster & Fictional Radio Implementation Plan

IDE entry point for the complete repository-audited voice and radio production plan.

**Original audit:** `1635653a2844f4ca3a3e9f01a78d479fef5f1046` (December 25, 2026).
**Documentation handoff base:** `b89bfcddf8f84b086cf319c450ad7a3b3839a98b`.

## Read in order

1. [A–D: audit, toolchain, setup, and source inventory](voice-remaster/01-audit-toolchain-inventory.md)
2. [E–F: voice design, character direction, mastering and quality checks](voice-remaster/02-voice-direction-mastering.md)
3. [G–H: job manifest, conversion, approval and safe publishing](voice-remaster/03-batch-and-approved-publishing.md)
4. [I–J (part 1): procedural integration, DJ links and fictional commercials](voice-remaster/04-runtime-and-radio-content.md)
5. [J (part 2): multi-speaker skits, scheduler and radio transport](voice-remaster/05-radio-skits-scheduling-transport.md)
6. [K: tests, release gates, implementation phases and limitations](voice-remaster/06-tests-and-execution-order.md)

All original implementation text, code, repository links, tests and caveats are preserved in these
six sequential documents. They are split to satisfy the 299-line limit in `tools/check.mjs`.

## IDE execution instructions

- Read all six files before making changes; use the phases and release gates in part 6.
- Re-audit the current checkout, including private local audio and any locally installed radio
  implementation, before changing interfaces. The original audit predates this documentation commit.
- Preserve gameplay and source recordings; stage replacement speech offline and publish only
  explicitly approved, rights-cleared assets. Keep model dependencies outside the shipped game.
- Implement all in-scope synthetic character voices, narration, announcers, DJ links, fictional
  ads and multi-speaker radio dialogue. Preserve existing music, real presenters and credits.
- Keep changes modular; run the repository checks and the plan's unit, integration and in-game
  tests. Do not treat the documentation examples as already installed or as evidence of a game run.
- Related existing documentation: [Sounds](SOUNDS.md), [Music](MUSIC.md),
  [Radio expansion](RADIO_EXPANSION.md), [Radio volume 2](RADIO_VOLUME_2.md).

This commit delivers the plan only. No game source, sound assets, radio assets or dependencies
are modified by the handoff.

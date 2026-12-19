# BLEACH TCG development instructions

Read GAME.md, docs/RULES.md, docs/DECISIONS.md, docs/ROADMAP.md and the relevant milestone document before changing this project. Inspect existing code and Git status first. Preserve unrelated edits and compatible functionality.

Preserve approved Rules Revision 14. A later explicitly approved decision supersedes an earlier conflicting proposal. Do not invent gameplay decisions or advance to another milestone without owner approval. M01 and M02 are authorized; M03–M07 are pending.

Gameplay legality belongs in the framework-independent engine, never the UI. Maintain deterministic, serializable state transitions and stable stack identities. Use synthetic fixtures, no unapproved production abilities or downloaded copyrighted artwork. Debug actions must remain explicit and separate from standard actions.

Add meaningful regression tests for gameplay changes. Update documentation when behavior changes. Run the actual package scripts and report actual test results. Disclose blockers, technical assumptions and deferred interactions. Approval status and implementation status must be tracked separately. Never claim deferred behavior is implemented.

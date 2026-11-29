# Number Nova

Single-player number merge game. Static app in dist; GitHub Pages uploads dist using one workflow. Selected branding: Cosmic 512 (variant 4). Supabase project: MyGames (caajrctjlxehhofuwhag); player state table: public.number_nova_progress. Guest play remains available locally. Optional email/password accounts synchronize an individual saved round, best score, coins and unlocked level. No leaderboard.

Rule: after claiming a value V, numbers <= V/256 can spawn only if they remain on the board. New round resets stage progression. Keep queue normalization, hammer and Back consistent.

Validation: node tests/spawn.cjs; node tests/levels.cjs; node tests/tools.cjs; node tests/merges.cjs; node tests/cloud.cjs.

Version 1.0.1: fixed viewport shell, stationary top panel, board sized to remaining height with its 5:7 ratio, always-visible next-piece controls, iPhone safe areas, compact short-screen and landscape layouts. No page scroll; dialogs retain their own scrolling.

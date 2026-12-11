# Number Nova

Single-player number merge game. Static app in dist; GitHub Pages uploads dist using one workflow. Selected branding: Cosmic 512 (variant 4). Supabase project: MyGames (caajrctjlxehhofuwhag); player state table: public.number_nova_progress. Guest play remains available locally. Optional email/password accounts synchronize an individual saved round, best score, coins and unlocked level. No leaderboard.

Rule: after claiming a value V, numbers <= V/1024 can spawn only if they remain on the board. New round resets stage progression. Keep queue normalization, hammer and Back consistent.

Validation: node tests/spawn.cjs; node tests/levels.cjs; node tests/tools.cjs; node tests/merges.cjs; node tests/cloud.cjs; node tests/updates.cjs; node tests/layout.cjs.

Version 1.0.1: fixed viewport shell, stationary top panel, board sized to remaining height with its 5:7 ratio, always-visible next-piece controls, iPhone safe areas, compact short-screen and landscape layouts. No page scroll; dialogs retain their own scrolling.

Version 1.0.2: reuse Anonymous fixed-body/relative opaque header, compact title/account/status area, remove mobile hint/footer to enlarge the board, no dvh height on the main shell. updates.js checks version.json without caching on launch, pageshow, resume and online; verifies the new HTML before reloading versioned assets. It checkpoints local state and flushes account saves before navigating; busy rounds, open dialogs, offline saves and failed requests defer the update.

Version 1.0.3: compact header with three stats, move cloud status into account dialog, put next-piece preview and all tools in one bottom bar. New game remains in the pause dialog. Opaque iOS status bar. Responsive logical canvas height fills tall screens without stretching tiles. Full-device simulation covers 402×874 (59/34 insets) and 375×812 (44/34).

Version 1.0.4: disable double-tap zoom on the viewport and controls using touch-action:manipulation; canvas retains touch-action:none. Remove the separate solid header/top-panel background so the existing app gradient continues behind it.

Version 1.0.5: CSS alone did not stop double-tap zoom on the user’s iPhone. touch.js cancels native tap defaults with a non-passive touchend listener, forwards one click to controls and keeps canvas pointerdown unchanged. Swipes, multitouch, long presses and editable fields are excluded.

Version 1.0.6: delay small-tile retirement fourfold: 2 at 2k, 4 at 4k, 8 at 8k, 16 at 16k and continue doubling. Existing board exceptions and saved rounds remain supported.

Version 1.0.7: score uses the resulting tile tier: 4=1, 8=2, 16=3, 2048=10 points per resolved group, including cascades. New scoring starts at zero for legacy rounds; board, coins and progression remain, old score/record are archived in legacyScores. Export scoreVersion=2 and store the local best in numberNovaBestV2 to avoid mixing formulas.

Version 1.0.8: reuse the AI Games MyGames session on the same origin. In-browser sign-out applies to the shared session.

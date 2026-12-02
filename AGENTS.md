# Number Nova

Prioritize quality, stability and the user experience. Start investigations in this repository; consult other MyApps repositories only for a specific dependency or requested comparison. Preserve existing mechanics and visual conventions. Never ship test accounts or demonstration records. Run the relevant tests before publishing. Public clients must contain only publishable Supabase keys; all player records require owner-scoped RLS. Keep this file and PROJECT.md accurate as the app changes. Do not publish to another host or change visibility without user authorization.

Mobile layout: keep the header and bottom next-piece controls visible in the viewport, with no page scroll. Keep tile shapes undistorted. On tall screens extend the logical board geometry to fill the available height; preserve canvas pointer coordinates. Account dialogs may scroll when the keyboard is open.

For iOS, keep the body fixed and the header relative and isolated, with the application background visible behind it. Avoid sticky compositing, backdrop blur and a separate dark header rectangle. Disable double-tap zoom with touch-action:manipulation and the non-passive touchend guard in touch.js. Preserve one click per control tap, immediate canvas pointerdown input, editable fields and dialog scrolling; preserve touch-action:none on the canvas. Version checks must preserve the current round, wait for a stable game/cloud save and avoid reload loops or clearing storage.

Layout QA must include full iPhone dimensions with explicit status-bar and home-indicator safe areas, not only a reduced iframe. Check title readability, full board, next piece and tool bar visually.

Spawn retirement starts at a claimed 2048 tile for value 2 and doubles thereafter (claimed V retires values <= V/1024 only when absent from the board). Preserve saved rounds and queue normalization.

Score version 2 awards log2(resulting tile)-1 points per merge group. Keep legacy score/record archived in saved state, separate from the new scores.

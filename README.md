# Candidate Pathways - Pin + Reorder sandbox

A working reference implementation of the announcement pin button (two states, full toggle feel)
and the pinned-first list reorder (FLIP travel). This is the **motion source of truth** for the
hand-off: every number in the spec is wired here so the dev copies behavior instead of re-deriving
it from prose. The matching Figma component carries the static visual states.

## Run it (zero install)

It is a single self-contained file using React + Framer Motion off a CDN. Serve the folder and open it:

```bash
cd candidate-pathways-pin-sandbox
python3 -m http.server 4321
# then open http://localhost:4321/
```

(Opening `index.html` directly off the file system also works in most browsers, but a local server
is the reliable path because of the ES module import map.)

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Runnable demo. Same logic as the `src/` files, bundled inline so it runs with no build step. |
| `src/motion-tokens.ts` | Every number from the spec in one place. Tune here. |
| `src/PinButton.tsx` | The pin button: rest / hover / pressed / pinned / focus, plus the toggle animation. |
| `src/PinnableList.tsx` | The pinned-first list with FLIP travel, lift, arrival pulse, Pinned divider, reduced-motion fallback. |

The `src/*.tsx` files are the copy-paste version for the real codebase. They import from
`framer-motion` and assume React 18+. Drop them in, wire `PinnableList` to your real data, and
delete the demo `index.html`.

## Spec -> code map

**Pin button** (`PinButton.tsx`)
- Rest: outline glyph, upright, stroke `iconSecondary #6B7280`, 20px icon in a 40px hit area (44px on coarse pointers via the CSS at the bottom of the file).
- Hover: stroke darkens to `iconPrimary`, faint circular bg fades in over 120ms ease-out.
- Pressed: whole button `whileTap` scale 0.92 for 80ms. Light haptic (`navigator.vibrate(10)`) fires on the pinning tap only.
- Pinned: head fills `accent`, glyph rotates to -45deg.
- Click-to-pin: rotate + scale-pop (1 -> 1.15 -> 1) + fill all fire together on a spring with overshoot (`stiffness 400, damping 17, mass 1`). Bezier alternative is in tokens (`pinOnBezier`, 200ms back-out).
- Unpin: same elements reversed, flatter: 150ms ease-out, no overshoot.
- Focus-visible: 2px accent ring at 2px offset (CSS at the bottom of `PinButton.tsx`).

**Reorder / bump** (`PinnableList.tsx`)
- FLIP via Framer Motion's `layout` prop. Transform + opacity only; never top/height/margin.
- Pin travel: displaced rows move together on one spring (`stiffness 280, damping 30, mass 1`, ~320ms). Bezier alt `rowPinBezier`.
- Lift while travelling (pin only): scale 1 -> 1.02 + shadow grows to 8-12px, then settles.
- Arrival highlight (pin only): accent tint at ~8% fading to 0 over ~400ms.
- Unpin travel: same curve, a touch quicker (~280ms), no lift / no pop / no arrival pulse.
- No stagger: displaced rows share one curve and one start.
- Interruptible: FLIP reads the current rendered position as the new "First", so rapid toggling re-targets natively. Nothing is queued or blocked.
- Divider + "Pinned" label sit between the two groups so travel reads as "moving into the pinned section".

**Single-pin rule:** only one item can be pinned at a time. Pinning an item clears whatever was previously pinned, and that row travels back down to its sorted spot. Pinning more than one defeats the purpose of "the one thing to look at", so the model enforces it rather than relying on the user. (The `pinnedAt` stamp + sort still resolve order cleanly if the rule is ever relaxed to multi-pin.)

**Reduced motion** (`prefers-reduced-motion: reduce`): `layout` is switched off, so there is no slide. Items fade at ~150ms and the arrival highlight does the explaining. The icon fill + rotation toggle is kept; only the springy overshoot is dropped.

## The numbers, in one place

| Thing | Value |
| --- | --- |
| Button press | scale 0.92, 80ms |
| Pin toggle (on) | spring 400 / 17 / 1, or `cubic-bezier(0.34, 1.56, 0.64, 1)` 200ms |
| Pin toggle (off) | 150ms ease-out, no overshoot |
| Row travel (pin) | spring 280 / 30 / 1, or `cubic-bezier(0.2, 0, 0, 1)` ~320ms |
| Row travel (unpin) | same curve, ~280ms |
| Lift (pin only) | scale 1.02 + shadow 8-12px |
| Arrival highlight | accent @ 8% -> 0%, ~400ms |
| Hover bg / stroke | 120ms ease-out |
| Reduced-motion fade | ~150ms |

## Edge cases handled / to confirm

- Already at top: pinning an item already on top does the button toggle with no travel (FLIP no-ops when position is unchanged).
- Long lists, target off-screen: not solved in this sandbox (the list is short). In production, if the landing slot is off-screen, cross-fade out-of-old / in-at-top or auto-scroll so the landing is visible rather than sliding thousands of px. Flagged for the dev.
- Single pin: pinning a second item unpins the first, which travels back down on the same reorder. Max one pinned at any time (see single-pin rule).

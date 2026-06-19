// Single source of truth for the pin / reorder motion spec.
// Every number from the design spec lives here so the dev tunes in one place.

export const tokens = {
  color: {
    iconSecondary: '#6B7280', // rest stroke (muted)
    iconPrimary: '#374151',   // hover stroke (darkened)
    accent: '#3A5FAD',        // pinned fill + focus ring (Candidate Pathways azure)
    neutralHover: 'rgba(17, 24, 39, 0.08)', // ~8% neutral circular hover bg
    accentPulse: 'rgba(58, 95, 173, 0.08)', // ~8% accent arrival highlight
    cardBg: '#F8F8F8',
    title: '#3A5FAD',
    date: '#898989',
    body: '#2B2B2B',
  },
  size: {
    icon: 20,       // glyph
    hit: 40,        // hit area (desktop)
    hitMobile: 44,  // hit area (coarse pointer)
  },
  motion: {
    // button press: tactile push-down
    press: { scale: 0.92, durationMs: 80 },
    // pin toggle ON: spring with overshoot (the satisfying pop). Bezier alt below.
    pinOn: { type: 'spring', stiffness: 400, damping: 17, mass: 1 },
    pinOnBezier: { duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }, // back-out
    // pin toggle OFF: flatter, no overshoot
    pinOff: { duration: 0.15, ease: [0, 0, 0.2, 1] },
    // scale pop applied on pinning only
    popMs: 200,
    // row travel (FLIP) on pin: near-critically damped, no visible bounce
    rowPin: { type: 'spring', stiffness: 280, damping: 30, mass: 1 },
    rowPinBezier: { duration: 0.32, ease: [0.2, 0, 0, 1] }, // emphasized-decelerate
    // row travel on unpin: same curve, a touch quicker, emotionally demoted
    rowUnpin: { type: 'spring', stiffness: 320, damping: 32, mass: 1 },
    // lift while travelling (pinning only)
    lift: { scale: 1.02, shadow: '0 8px 12px rgba(0, 0, 0, 0.15)', durationMs: 360 },
    shadowRest: '0 0 0 rgba(0, 0, 0, 0)',
    // arrival highlight (pinning only)
    arrivalMs: 400,
    // hover bg / stroke darken
    hoverMs: 120,
    // reduced-motion cross-fade
    reducedFadeMs: 150,
  },
} as const;

export type Tokens = typeof tokens;

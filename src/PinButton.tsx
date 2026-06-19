import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { tokens } from './motion-tokens';

const { color, size, motion: m } = tokens;

export interface PinButtonProps {
  pinned: boolean;
  onToggle: (next: boolean) => void;
  label?: string;
}

// Thumbtack glyph. The head is a closed path so it fills solid when pinned;
// the needle is a separate stroked line that always reads as the point.
function Glyph({ pinned, hovered, reduce }: { pinned: boolean; hovered: boolean; reduce: boolean }) {
  const stroke = pinned ? color.accent : hovered ? color.iconPrimary : color.iconSecondary;
  const headFill = pinned ? color.accent : 'rgba(58, 95, 173, 0)';
  const strokeT = { duration: m.hoverMs / 1000, ease: [0, 0, 0.2, 1] as const };

  return (
    <motion.svg
      width={size.icon}
      height={size.icon}
      viewBox="0 0 24 24"
      fill="none"
      style={{ transformBox: 'fill-box', transformOrigin: 'center', overflow: 'visible' }}
      // rotate + scale-pop fire together; pop only on the way IN.
      animate={{ rotate: pinned ? -45 : 0, scale: pinned && !reduce ? [1, 1.15, 1] : 1 }}
      transition={{
        rotate: pinned ? m.pinOn : m.pinOff,
        scale: pinned
          ? { duration: m.popMs / 1000, ease: [0.34, 1.56, 0.64, 1], times: [0, 0.5, 1] }
          : m.pinOff,
        default: pinned ? m.pinOn : m.pinOff,
      }}
    >
      <motion.path
        d="M8.4 4.6c.3-.4 1.2-.6 3.6-.6s3.3.2 3.6.6l-1 4.2c1 .7 1.8 1.9 1.8 3.2H7.6c0-1.3.8-2.5 1.8-3.2l-1-4.2z"
        strokeWidth={2}
        strokeLinejoin="round"
        animate={{ stroke, fill: headFill }}
        transition={{ stroke: strokeT, fill: pinned ? m.pinOn : m.pinOff }}
      />
      <motion.line
        x1="12"
        y1="12"
        x2="12"
        y2="19"
        strokeWidth={2}
        strokeLinecap="round"
        animate={{ stroke }}
        transition={{ stroke: strokeT }}
      />
    </motion.svg>
  );
}

export function PinButton({ pinned, onToggle, label = 'Pin announcement' }: PinButtonProps) {
  const reduce = useReducedMotion() ?? false;
  const [hovered, setHovered] = useState(false);

  function handleClick() {
    const next = !pinned;
    // light haptic on the pinning moment (mobile only; no-op elsewhere)
    if (next && typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(10);
    onToggle(next);
  }

  return (
    <motion.button
      type="button"
      aria-pressed={pinned}
      aria-label={label}
      onClick={handleClick}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileTap={reduce ? undefined : { scale: m.press.scale }}
      transition={{ duration: m.press.durationMs / 1000, ease: [0, 0, 0.2, 1] }}
      className="pin-button"
      style={{
        position: 'relative',
        width: size.hit,
        height: size.hit,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        background: 'transparent',
        padding: 0,
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        flex: '0 0 auto',
      }}
    >
      {/* faint circular hover background */}
      <motion.span
        aria-hidden
        animate={{ opacity: hovered && !pinned ? 1 : 0 }}
        transition={{ duration: m.hoverMs / 1000, ease: [0, 0, 0.2, 1] }}
        style={{ position: 'absolute', inset: 4, borderRadius: '50%', background: color.neutralHover }}
      />
      <Glyph pinned={pinned} hovered={hovered} reduce={reduce} />
    </motion.button>
  );
}

// Drop this next to the component (or into your global stylesheet):
//
// .pin-button:focus-visible { outline: 2px solid #3A5FAD; outline-offset: 2px; border-radius: 8px; }
// @media (pointer: coarse) { .pin-button { width: 44px; height: 44px; } }

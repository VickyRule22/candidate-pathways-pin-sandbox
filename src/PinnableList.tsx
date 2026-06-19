import { useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { PinButton } from './PinButton';
import { tokens } from './motion-tokens';

const { color, motion: m } = tokens;

export interface PinItem {
  id: string;
  title: string;
  body: string;
  date: string;
}

interface Row extends PinItem {
  pinned: boolean;
  pinnedAt: number | null; // monotonic stamp: newest pin sorts to top
  order: number; // original order for the unpinned group
}

export function PinnableList({ initial }: { initial: PinItem[] }) {
  const reduce = useReducedMotion() ?? false;
  const seq = useRef(0);
  const [rows, setRows] = useState<Row[]>(() =>
    initial.map((it, i) => ({ ...it, pinned: false, pinnedAt: null, order: i }))
  );
  // which item the user just acted on, and how (drives lift + arrival pulse + travel curve)
  const [acted, setActed] = useState<{ id: string; action: 'pin' | 'unpin'; stamp: number } | null>(null);

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1; // pinned group first
      if (a.pinned && b.pinned) return (b.pinnedAt ?? 0) - (a.pinnedAt ?? 0); // newest pinned on top
      return a.order - b.order; // stable for the rest
    });
  }, [rows]);

  const hasPinned = sorted.some((r) => r.pinned);
  const firstUnpinned = sorted.findIndex((r) => !r.pinned);

  function toggle(id: string, next: boolean) {
    seq.current += 1;
    const stamp = seq.current;
    // SINGLE-PIN: only one item can be pinned at a time. Pinning an item
    // clears whatever else was pinned (that row travels back down).
    setRows((prev) =>
      prev.map((r) => {
        if (r.id === id) return { ...r, pinned: next, pinnedAt: next ? stamp : null };
        if (next && r.pinned) return { ...r, pinned: false, pinnedAt: null };
        return r;
      })
    );
    setActed({ id, action: next ? 'pin' : 'unpin', stamp });
  }

  // Displaced rows all move on ONE curve per reorder (no stagger).
  const travel = acted?.action === 'unpin' ? m.rowUnpin : m.rowPin;

  return (
    <LayoutGroup>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {hasPinned && <GroupLabel reduce={reduce} travel={travel} />}
        {sorted.map((row, i) => {
          const divider =
            hasPinned && firstUnpinned !== -1 && i === firstUnpinned ? (
              <Divider key="group-divider" reduce={reduce} travel={travel} />
            ) : null;
          return (
            <FragmentRow key={row.id}>
              {divider}
              <Card
                row={row}
                reduce={reduce}
                travel={travel}
                acted={acted?.id === row.id ? acted : null}
                onToggle={(next) => toggle(row.id, next)}
              />
            </FragmentRow>
          );
        })}
      </ul>
    </LayoutGroup>
  );
}

// keeps the optional divider + card adjacent without an extra DOM wrapper
function FragmentRow({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function GroupLabel({ reduce, travel }: { reduce: boolean; travel: object }) {
  return (
    <motion.li
      layout={!reduce}
      transition={{ layout: travel }}
      style={{ listStyle: 'none', font: '600 12px/1 Arial, sans-serif', letterSpacing: 0.6, textTransform: 'uppercase', color: color.date, paddingLeft: 4 }}
    >
      Pinned
    </motion.li>
  );
}

function Divider({ reduce, travel }: { reduce: boolean; travel: object }) {
  return (
    <motion.li
      layout={!reduce}
      transition={{ layout: travel }}
      aria-hidden
      style={{ listStyle: 'none', height: 1, background: '#E5E7EB', margin: '4px 0' }}
    />
  );
}

interface CardProps {
  row: Row;
  reduce: boolean;
  travel: object;
  acted: { action: 'pin' | 'unpin'; stamp: number } | null;
  onToggle: (next: boolean) => void;
}

function Card({ row, reduce, travel, acted, onToggle }: CardProps) {
  const lifting = acted?.action === 'pin' && !reduce;

  return (
    <motion.li
      layout={!reduce}
      transition={{ layout: travel }}
      initial={reduce ? { opacity: 0 } : false}
      // lift (scale + shadow) only while travelling on a pin; otherwise sit at rest
      animate={
        lifting
          ? { scale: [1, m.lift.scale, 1], boxShadow: [m.shadowRest, m.lift.shadow, m.shadowRest], opacity: 1 }
          : { scale: 1, boxShadow: m.shadowRest, opacity: 1 }
      }
      transitionEnd={{ boxShadow: m.shadowRest }}
      style={{
        position: 'relative',
        listStyle: 'none',
        background: color.cardBg,
        borderRadius: 20,
        padding: 24,
      }}
    >
      {/* arrival highlight: pulses once per pin */}
      {row.pinned && acted?.action === 'pin' && (
        <motion.span
          key={`pulse-${row.pinnedAt}`}
          aria-hidden
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: m.arrivalMs / 1000, ease: [0, 0, 0.2, 1] }}
          style={{ position: 'absolute', inset: 0, borderRadius: 20, background: color.accentPulse, pointerEvents: 'none' }}
        />
      )}

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <h3 style={{ margin: 0, font: '700 16px/1.2 Arial, sans-serif', color: color.title }}>{row.title}</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '0 0 auto' }}>
          <span style={{ font: '400 12px/1.4 Arial, sans-serif', color: color.date, whiteSpace: 'nowrap' }}>{row.date}</span>
          <PinButton pinned={row.pinned} onToggle={onToggle} />
        </div>
      </header>
      <p style={{ margin: '12px 0 0', font: '400 15px/1.5 Arial, sans-serif', color: color.body }}>{row.body}</p>
    </motion.li>
  );
}

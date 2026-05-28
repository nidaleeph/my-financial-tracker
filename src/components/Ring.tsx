import type { ReactNode } from 'react';

interface RingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  label?: ReactNode;
  accent?: string;
}

export function Ring({
  value,
  max,
  size = 140,
  strokeWidth = 8,
  label,
  accent = 'var(--accent)',
}: RingProps) {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value / max));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--surface-hi)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={accent}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - c * pct}
          style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(.3,.7,.4,1)' }}
        />
      </svg>
      {label && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label}
        </div>
      )}
    </div>
  );
}

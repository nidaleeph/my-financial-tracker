interface BarProps {
  value: number;
  max: number;
  height?: number;
  accent?: string;
  track?: string;
}

export function Bar({
  value,
  max,
  height = 6,
  accent = 'var(--accent)',
  track = 'var(--surface-hi)',
}: BarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height, background: track }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: accent }}
      />
    </div>
  );
}

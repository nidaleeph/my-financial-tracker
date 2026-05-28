interface StatusDotProps {
  tone?: 'accent' | 'warn' | 'danger';
}

const COLORS = {
  accent: 'var(--accent)',
  warn: 'var(--warn)',
  danger: 'var(--danger)',
} as const;

export function StatusDot({ tone = 'accent' }: StatusDotProps) {
  return (
    <span className="relative inline-flex w-2 h-2">
      <span
        className="absolute inset-0 rounded-full animate-ping opacity-60"
        style={{ background: COLORS[tone] }}
      />
      <span
        className="relative inline-flex w-2 h-2 rounded-full"
        style={{ background: COLORS[tone] }}
      />
    </span>
  );
}

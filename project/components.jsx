/* global React */
// components.jsx — Shared UI primitives for the Expense Tracker

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ─── Icons (inline SVG, monoline 1.5px) ──────────────────────────────────────
const Icon = ({ name, size = 16, strokeWidth = 1.5, className = '' }) => {
  const paths = {
    home: 'M3 11.5 12 4l9 7.5M5 10v10h14V10',
    car: 'M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M8 11h8',
    phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    laptop: 'M4 7h16v10H4zM2 19h20',
    key: 'M14 7a4 4 0 1 1-3.8 5.2L4 18.5V20h2v-1.5l1.5-1.5V15h2v-1.5l1.5-1.5',
    dumbbell: 'M4 8v8M7 6v12M17 6v12M20 8v8M7 12h10',
    hand: 'M9 11V5a1.5 1.5 0 0 1 3 0v6M12 11V4a1.5 1.5 0 0 1 3 0v7M15 11V6a1.5 1.5 0 0 1 3 0v9a5 5 0 0 1-10 0v-3l-2-1.5a1.5 1.5 0 0 1 2-2.2L9 11',
    bolt: 'M13 3 5 14h6l-1 7 8-11h-6l1-7z',
    road: 'M7 21 9 3M17 21l-2-18M12 6v3M12 12v3M12 18v3',
    tv: 'M3 6h18v12H3zM8 21h8M12 6V3',
    sparkle: 'M12 3v6M12 15v6M3 12h6M15 12h6M5.5 5.5l4 4M14.5 14.5l4 4M18.5 5.5l-4 4M9.5 14.5l-4 4',
    wallet: 'M3 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 7V5a2 2 0 0 1 2-2h11M17 14h.01',
    trend: 'M3 17 9 11l4 4 8-8M21 7h-5M21 7v5',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    spark: 'M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83',
    ring: 'M12 4l8 4-8 12-8-12z',
    plus: 'M12 5v14M5 12h14',
    arrow: 'M5 12h14M13 5l7 7-7 7',
    arrowDown: 'M12 5v14M5 12l7 7 7-7',
    arrowUp: 'M12 19V5M5 12l7-7 7 7',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    layers: 'M12 2 2 8l10 6 10-6-10-6zM2 16l10 6 10-6M2 12l10 6 10-6',
    chart: 'M3 3v18h18M7 14l3-3 4 4 6-7',
    pie: 'M21 12a9 9 0 1 1-9-9v9h9z',
    calendar: 'M3 7h18v14H3zM3 7l1-3h16l1 3M8 3v4M16 3v4M3 12h18',
    download: 'M12 3v12M6 11l6 6 6-6M4 21h16',
    settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    flow: 'M3 6h6l3 6 3-6h6M3 18h6l3-6 3 6h6',
    check: 'M5 12l5 5L20 7',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 3',
    flame: 'M12 22a6 6 0 0 0 6-6c0-4-3-7-3-7s-1 2-3 2-3-9-3-9-5 5-5 12a6 6 0 0 0 6 6z',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    dot: 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    heart: 'M12 21s-7-4.5-9.5-9.5A5 5 0 0 1 12 5.5 5 5 0 0 1 21.5 11.5C19 16.5 12 21 12 21z',
    gift: 'M3 9h18v12H3zM3 9l3-4h12l3 4M12 9v12M9 9V5a3 3 0 0 1 6 0v4',
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
         stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round"
         strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={paths[name] || paths.dot} />
    </svg>
  );
};

// ─── Card ────────────────────────────────────────────────────────────────────
const Card = ({ children, className = '', interactive = false, ...rest }) => (
  <div
    className={`relative bg-[var(--surface)] border border-[var(--border)] rounded-2xl ${interactive ? 'transition hover:border-[var(--border-hi)] hover:bg-[var(--surface-hi)]' : ''} ${className}`}
    {...rest}>
    {children}
  </div>
);

// ─── Animated Number Counter ─────────────────────────────────────────────────
const NumberRoll = ({ value, prefix = '', suffix = '', decimals = 0, className = '', duration = 700 }) => {
  const [displayed, setDisplayed] = useState(value);
  const rafRef = useRef(0);
  const fromRef = useRef(value);
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    const from = fromRef.current;
    const to = value;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (to - from) * eased;
      setDisplayed(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else fromRef.current = to;
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);
  const formatted = Math.abs(displayed).toLocaleString('en-US', {
    minimumFractionDigits: decimals, maximumFractionDigits: decimals
  });
  const sign = displayed < 0 ? '−' : '';
  return (
    <span className={`tabular-nums ${className}`}>
      {sign}{prefix}{formatted}{suffix}
    </span>
  );
};

// ─── KPI Tile ────────────────────────────────────────────────────────────────
const KPI = ({ label, value, delta, trend, sub, accent = false, prefix = '₱' }) => (
  <Card className="p-5 flex flex-col gap-3 min-h-[140px]">
    <div className="flex items-start justify-between">
      <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">{label}</span>
      {trend && (
        <span className={`text-[10px] font-mono flex items-center gap-1 ${trend === 'up' ? 'text-[var(--accent)]' : 'text-[var(--danger)]'}`}>
          <Icon name={trend === 'up' ? 'arrowUp' : 'arrowDown'} size={10} />
          {delta}
        </span>
      )}
    </div>
    <div className={`font-mono ${accent ? 'text-[var(--accent)]' : 'text-[var(--fg)]'} text-[34px] leading-none tracking-tight`}>
      <NumberRoll value={value} prefix={prefix} />
    </div>
    {sub && <div className="text-xs text-[var(--muted)] mt-auto">{sub}</div>}
  </Card>
);

// ─── Progress Bar ────────────────────────────────────────────────────────────
const Bar = ({ value, max, height = 6, accent = 'var(--accent)', track = 'var(--surface-hi)' }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height, background: track }}>
      <div className="h-full rounded-full transition-all duration-700"
           style={{ width: `${pct}%`, background: accent }} />
    </div>
  );
};

// ─── Progress Ring ───────────────────────────────────────────────────────────
const Ring = ({ value, max, size = 140, strokeWidth = 8, label, accent = 'var(--accent)' }) => {
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, Math.max(0, value / max));
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={r} stroke="var(--surface-hi)"
                strokeWidth={strokeWidth} fill="none" />
        <circle cx={size/2} cy={size/2} r={r} stroke={accent}
                strokeWidth={strokeWidth} fill="none" strokeLinecap="round"
                strokeDasharray={c} strokeDashoffset={c - c * pct}
                style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(.3,.7,.4,1)' }} />
      </svg>
      {label && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label}
        </div>
      )}
    </div>
  );
};

// ─── Sparkline ───────────────────────────────────────────────────────────────
const Sparkline = ({ data, width = 100, height = 28, accent = 'var(--accent)', fill = true }) => {
  if (!data || data.length === 0) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 2) - 1;
    return `${x},${y}`;
  });
  const path = `M ${points.join(' L ')}`;
  const area = `${path} L ${width},${height} L 0,${height} Z`;
  return (
    <svg width={width} height={height} className="block">
      {fill && (
        <path d={area} fill={accent} opacity="0.12" />
      )}
      <path d={path} stroke={accent} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={width} cy={height - ((data[data.length-1] - min) / range) * (height - 2) - 1}
              r="2" fill={accent} />
    </svg>
  );
};

// ─── Section Header ──────────────────────────────────────────────────────────
const SectionHeader = ({ eyebrow, title, action }) => (
  <div className="flex items-end justify-between mb-4">
    <div>
      {eyebrow && (
        <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)] mb-1.5 font-mono">
          {eyebrow}
        </div>
      )}
      <h2 className="text-2xl font-medium tracking-tight text-[var(--fg)]">{title}</h2>
    </div>
    {action}
  </div>
);

// ─── Pill/Badge ──────────────────────────────────────────────────────────────
const Pill = ({ children, tone = 'default', icon }) => {
  const tones = {
    default: 'bg-[var(--surface-hi)] text-[var(--fg)] border-[var(--border)]',
    accent: 'bg-[var(--accent-bg)] text-[var(--accent)] border-[var(--accent-border)]',
    warn: 'bg-[var(--warn-bg)] text-[var(--warn)] border-[var(--warn-border)]',
    danger: 'bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger-border)]',
    muted: 'bg-transparent text-[var(--muted)] border-[var(--border)]',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border ${tones[tone]}`}>
      {icon && <Icon name={icon} size={10} />}
      {children}
    </span>
  );
};

// ─── Status Dot (live indicator) ─────────────────────────────────────────────
const StatusDot = ({ tone = 'accent' }) => {
  const colors = { accent: 'var(--accent)', warn: 'var(--warn)', danger: 'var(--danger)' };
  return (
    <span className="relative inline-flex w-2 h-2">
      <span className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ background: colors[tone] }} />
      <span className="relative inline-flex w-2 h-2 rounded-full" style={{ background: colors[tone] }} />
    </span>
  );
};

// ─── Button ──────────────────────────────────────────────────────────────────
const Button = ({ children, variant = 'default', icon, onClick, className = '' }) => {
  const variants = {
    default: 'bg-[var(--surface-hi)] text-[var(--fg)] border border-[var(--border)] hover:border-[var(--border-hi)]',
    primary: 'bg-[var(--accent)] text-[var(--accent-fg)] border border-[var(--accent)] hover:brightness-110',
    ghost: 'text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hi)]',
  };
  return (
    <button onClick={onClick}
            className={`inline-flex items-center gap-2 px-3 h-9 rounded-lg text-[13px] font-medium transition ${variants[variant]} ${className}`}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  );
};

Object.assign(window, {
  Icon, Card, NumberRoll, KPI, Bar, Ring, Sparkline, SectionHeader, Pill, StatusDot, Button,
});

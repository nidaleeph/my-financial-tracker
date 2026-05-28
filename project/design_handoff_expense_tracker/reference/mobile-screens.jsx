/* global React, INCOME, EXPENSES, GOALS, SAVINGS, INVESTMENTS, TOTAL_INCOME, TOTAL_EXPENSES,
   NET_CASHFLOW, SAVINGS_RATE, TODAY, fmt, weddingCountdown, buildForecast, daysBetween,
   Icon, Card, NumberRoll, Bar, Ring, Sparkline, Pill, StatusDot */

// mobile-screens.jsx — Mobile-first screens for the Expense Tracker
const { useState, useEffect, useRef, useMemo } = React;

const CATEGORY_COLORS = {
  vehicle:   'var(--accent)',
  giving:    'oklch(0.78 0.18 25)',     // warm coral — sacred
  family:    'oklch(0.72 0.12 50)',     // amber
  devices:   'oklch(0.7 0.1 200)',      // cool blue
  lifestyle: 'oklch(0.6 0.05 280)',     // muted violet
  wellness:  'oklch(0.7 0.13 150)',     // sage
};

// ─── Shared mobile chrome ────────────────────────────────────────────────────
const ScreenTitle = ({ eyebrow, title, accent }) => (
  <div className="px-5 pt-5 pb-3">
    {eyebrow && (
      <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-1.5 flex items-center gap-2">
        <StatusDot tone={accent || 'accent'} />
        {eyebrow}
      </div>
    )}
    <h1 className="text-[28px] font-medium tracking-tight text-[var(--fg)] leading-[1.1]">{title}</h1>
  </div>
);

const Tile = ({ children, className = '', onClick }) => (
  <div onClick={onClick}
       className={`bg-[var(--surface)] border border-[var(--border)] rounded-2xl ${onClick ? 'active:scale-[0.99] transition' : ''} ${className}`}>
    {children}
  </div>
);

// ─── Wedding Hero Card ───────────────────────────────────────────────────────
const WeddingHero = ({ onOpen }) => {
  const { days, months } = weddingCountdown();
  const wedding = GOALS.find(g => g.id === 'wedding');
  const pct = wedding.saved / wedding.target;
  const monthlyNeeded = Math.ceil((wedding.target - wedding.saved) / months);
  const onPace = NET_CASHFLOW >= monthlyNeeded;

  return (
    <div onClick={onOpen}
         className="relative mx-5 rounded-3xl overflow-hidden active:scale-[0.99] transition cursor-pointer"
         style={{
           background: 'linear-gradient(135deg, var(--surface) 0%, var(--surface-hi) 100%)',
           border: '1px solid var(--border-hi)',
         }}>
      {/* Glow */}
      <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-30 pointer-events-none"
           style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)' }} />

      <div className="relative p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-mono mb-1 flex items-center gap-1.5">
              <Icon name="ring" size={11} />
              Primary Goal
            </div>
            <div className="font-display text-[34px] leading-[1] text-[var(--fg)] tracking-tight"
                 style={{ fontFamily: 'var(--font-display)' }}>
              Wedding
            </div>
            <div className="text-[12px] text-[var(--muted)] font-mono mt-1">
              25 · FEB · 2027
            </div>
          </div>
          <Ring value={wedding.saved} max={wedding.target} size={84} strokeWidth={6}
                label={
                  <div className="text-center">
                    <div className="font-mono text-[18px] text-[var(--fg)] leading-none">{Math.round(pct*100)}%</div>
                    <div className="text-[8px] uppercase tracking-wider text-[var(--muted)] mt-0.5">saved</div>
                  </div>
                } />
        </div>

        {/* Countdown numbers */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { v: months, l: 'months' },
            { v: Math.floor(days / 7), l: 'weeks' },
            { v: days, l: 'days' },
          ].map((c, i) => (
            <div key={i} className="bg-[var(--bg)] rounded-xl px-3 py-2.5 border border-[var(--border)]">
              <div className="font-mono text-[24px] text-[var(--fg)] leading-none tabular-nums">{c.v}</div>
              <div className="text-[9px] uppercase tracking-[0.15em] text-[var(--muted)] mt-1">{c.l}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="flex items-baseline justify-between mb-2">
          <span className="font-mono text-[13px] text-[var(--fg)]">
            ₱{(wedding.saved/1000).toFixed(0)}K <span className="text-[var(--muted)]">/ ₱{(wedding.target/1000).toFixed(0)}K</span>
          </span>
          <Pill tone={onPace ? 'accent' : 'warn'} icon={onPace ? 'check' : 'flame'}>
            {onPace ? 'On Pace' : 'Behind'}
          </Pill>
        </div>
        <Bar value={wedding.saved} max={wedding.target} height={4} />
        <div className="text-[11px] text-[var(--muted)] mt-2.5 font-mono">
          ₱{monthlyNeeded.toLocaleString()}/mo · {months} months to go
        </div>
      </div>
    </div>
  );
};

// ─── Home Screen ─────────────────────────────────────────────────────────────
const HomeScreen = ({ onOpenWedding, onOpenAdd }) => {
  return (
    <div className="pb-28">
      {/* Header */}
      <div className="px-5 pt-3 pb-2 flex items-center justify-between">
        <div>
          <div className="text-[11px] text-[var(--muted)] font-mono">MAY · 2026</div>
          <div className="text-[20px] text-[var(--fg)] tracking-tight">Good evening, Jonathan</div>
        </div>
        <div className="flex gap-2">
          <button className="w-9 h-9 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--fg)]">
            <Icon name="search" size={15} />
          </button>
          <button className="w-9 h-9 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--fg)] relative">
            <Icon name="bell" size={15} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
          </button>
        </div>
      </div>

      {/* Net Worth headline */}
      <div className="px-5 py-4">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono flex items-center gap-2 mb-2">
          <StatusDot /> Cash Flow · This Month
        </div>
        <div className="font-mono text-[var(--accent)] text-[52px] leading-none tracking-tight">
          <NumberRoll value={NET_CASHFLOW} prefix="+₱" />
        </div>
        <div className="text-[12px] text-[var(--muted)] font-mono mt-2">
          ₱{TOTAL_INCOME.toLocaleString()} in · ₱{TOTAL_EXPENSES.toLocaleString()} out · {Math.round(SAVINGS_RATE*100)}% saved
        </div>
      </div>

      {/* Wedding hero */}
      <div className="mt-2">
        <WeddingHero onOpen={onOpenWedding} />
      </div>

      {/* KPI grid */}
      <div className="px-5 mt-4 grid grid-cols-2 gap-3">
        <Tile className="p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="arrowDown" size={14} className="text-[var(--accent)]" />
            <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] font-mono">Income</span>
          </div>
          <div className="font-mono text-[22px] text-[var(--fg)] tabular-nums">₱{(TOTAL_INCOME/1000).toFixed(0)}K</div>
          <Sparkline data={[280, 285, 290, 290, 294, 294]} width={120} height={20} />
        </Tile>
        <Tile className="p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="arrowUp" size={14} className="text-[var(--warn)]" />
            <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] font-mono">Expenses</span>
          </div>
          <div className="font-mono text-[22px] text-[var(--fg)] tabular-nums">₱{(TOTAL_EXPENSES/1000).toFixed(0)}K</div>
          <Sparkline data={[88, 90, 92, 92, 94, 94]} width={120} height={20} accent="var(--warn)" />
        </Tile>
      </div>

      {/* Giving — celebrate, don't bury */}
      <div className="px-5 mt-5">
        <div className="relative overflow-hidden rounded-2xl p-4 border"
             style={{
               background: 'linear-gradient(135deg, oklch(0.78 0.18 25 / 0.08), oklch(0.78 0.18 25 / 0.02))',
               borderColor: 'oklch(0.78 0.18 25 / 0.25)',
             }}>
          <div className="absolute -bottom-8 -right-6 opacity-10 pointer-events-none">
            <Icon name="heart" size={120} strokeWidth={1} />
          </div>
          <div className="relative flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                 style={{ background: 'oklch(0.78 0.18 25 / 0.15)', color: 'oklch(0.78 0.18 25)' }}>
              <Icon name="heart" size={15} />
            </div>
            <div className="flex-1">
              <div className="text-[10px] uppercase tracking-[0.2em] font-mono" style={{ color: 'oklch(0.78 0.18 25)' }}>
                Tithes & Giving · Sacred First
              </div>
              <div className="text-[12px] text-[var(--muted)] mt-0.5 font-mono">10.0% of net income</div>
            </div>
          </div>
          <div className="relative flex items-baseline justify-between">
            <span className="font-mono text-[26px] text-[var(--fg)] tabular-nums leading-none">
              ₱29,000<span className="text-[14px] text-[var(--muted)]">/mo</span>
            </span>
            <span className="font-mono text-[11px]" style={{ color: 'oklch(0.78 0.18 25)' }}>₱348K/yr</span>
          </div>
        </div>
      </div>

      {/* Goals strip */}
      <div className="mt-6">
        <div className="px-5 flex items-center justify-between mb-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono">Active Goals</span>
          <span className="text-[11px] text-[var(--accent)] font-mono">View all →</span>
        </div>
        <div className="flex gap-3 px-5 overflow-x-auto no-scrollbar pb-2">
          {GOALS.slice(0, 4).map((g) => {
            const pct = g.saved / g.target;
            return (
              <div key={g.id} className="flex-shrink-0 w-[148px] bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-3.5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)]">
                    <Icon name={g.id === 'wedding' ? 'ring' : g.id === 'emergency' ? 'flame' : g.id === 'invest-1m' ? 'trend' : 'home'} size={14} />
                  </div>
                  <span className="text-[10px] text-[var(--muted)] font-mono">{Math.round(pct*100)}%</span>
                </div>
                <div className="text-[12px] text-[var(--fg)] mb-1 leading-tight">{g.label}</div>
                <div className="text-[10px] text-[var(--muted)] font-mono mb-2">₱{(g.target/1000).toFixed(0)}K target</div>
                <Bar value={g.saved} max={g.target} height={3} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Insights */}
      <div className="px-5 mt-6">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">Insights</div>
        <Tile className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-bg)] flex items-center justify-center text-[var(--accent)] flex-shrink-0">
              <Icon name="spark" size={14} />
            </div>
            <div className="flex-1">
              <div className="text-[13px] text-[var(--fg)] leading-snug">
                iPhone payment ends in <span className="font-mono text-[var(--accent)]">14 months</span>
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-1 leading-snug">
                ₱4,500/mo will free up Jul 2027 — auto-route to investments?
              </div>
            </div>
          </div>
        </Tile>
        <Tile className="p-4 mt-2">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--warn-bg)] flex items-center justify-center text-[var(--warn)] flex-shrink-0">
              <Icon name="trend" size={14} />
            </div>
            <div className="flex-1">
              <div className="text-[13px] text-[var(--fg)] leading-snug">
                Wedding savings on track
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-1 leading-snug">
                At current pace you'll hit ₱600K by Dec 2026 — 2 months early.
              </div>
            </div>
          </div>
        </Tile>
      </div>
    </div>
  );
};

// ─── Spend Screen ────────────────────────────────────────────────────────────
const SpendScreen = () => {
  const [filter, setFilter] = useState('all');
  const sorted = [...EXPENSES].sort((a, b) => b.amount - a.amount);
  const categoryTotals = EXPENSES.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});
  const cats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  return (
    <div className="pb-28">
      <ScreenTitle eyebrow="Fixed Expenses · May 2026" title="Where it goes" />

      {/* Total */}
      <div className="px-5">
        <div className="font-mono text-[var(--fg)] text-[44px] leading-none tracking-tight">
          <NumberRoll value={TOTAL_EXPENSES} prefix="₱" />
        </div>
        <div className="text-[12px] text-[var(--muted)] font-mono mt-2">
          {Math.round(TOTAL_EXPENSES/TOTAL_INCOME*100)}% of income · {EXPENSES.length} commitments
        </div>
      </div>

      {/* Stacked bar of categories */}
      <div className="mx-5 mt-5 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">By Category</div>
        <div className="h-2 flex rounded-full overflow-hidden bg-[var(--surface-hi)]">
          {cats.map(([cat, amt]) => (
            <div key={cat} style={{ width: `${amt/TOTAL_EXPENSES*100}%`, background: CATEGORY_COLORS[cat] || 'var(--muted)' }} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-y-1.5 gap-x-3">
          {cats.map(([cat, amt]) => (
            <div key={cat} className="flex items-center gap-2 text-[11px]">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: CATEGORY_COLORS[cat] || 'var(--muted)' }} />
              <span className="capitalize text-[var(--fg)] flex-1">{cat}</span>
              <span className="font-mono text-[var(--muted)]">₱{(amt/1000).toFixed(1)}K</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter chips */}
      <div className="px-5 mt-6 flex gap-2 overflow-x-auto no-scrollbar">
        {['all', 'vehicle', 'giving', 'family', 'devices', 'lifestyle', 'wellness'].map((f) => (
          <button key={f}
                  onClick={() => setFilter(f)}
                  className={`flex-shrink-0 px-3 h-8 rounded-full text-[11px] font-medium uppercase tracking-wider transition ${filter === f ? 'bg-[var(--fg)] text-[var(--bg)]' : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--border)]'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Expense list */}
      <div className="px-5 mt-4 space-y-2">
        {sorted.filter(e => filter === 'all' || e.category === filter).map((e) => {
          const endDate = e.end ? new Date(e.end) : null;
          const monthsLeft = endDate ? Math.max(0, Math.round((endDate - TODAY) / (1000*60*60*24*30))) : null;
          return (
            <Tile key={e.id} className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)] flex-shrink-0">
                  <Icon name={e.icon} size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] text-[var(--fg)] truncate">{e.label}</span>
                    <span className="font-mono text-[14px] text-[var(--fg)] tabular-nums flex-shrink-0">₱{e.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {monthsLeft != null ? (
                      <span className="text-[10px] text-[var(--muted)] font-mono">
                        {monthsLeft}mo left · ends {endDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })}
                      </span>
                    ) : (
                      <span className="text-[10px] text-[var(--muted)] font-mono">ongoing</span>
                    )}
                    {e.estimated && <Pill tone="muted">est</Pill>}
                  </div>
                </div>
              </div>
            </Tile>
          );
        })}
      </div>

      {/* Future relief */}
      <div className="mx-5 mt-6 p-4 rounded-2xl border border-dashed border-[var(--accent-border)] bg-[var(--accent-bg)]">
        <div className="flex items-start gap-3">
          <Icon name="spark" size={14} className="text-[var(--accent)] mt-0.5" />
          <div className="flex-1">
            <div className="text-[12px] text-[var(--accent)] font-mono uppercase tracking-wider mb-1">Coming Free</div>
            <div className="text-[12px] text-[var(--fg)] leading-snug">
              <span className="font-mono text-[var(--accent)]">₱10,800/mo</span> released by May 2028 as iPhone & MacBook payments end.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Goals Screen ────────────────────────────────────────────────────────────
const GoalsScreen = ({ onOpenWedding }) => {
  const [tab, setTab] = useState('active');
  return (
    <div className="pb-28">
      <ScreenTitle eyebrow="4 goals tracked" title="Goals" />

      {/* Tabs */}
      <div className="px-5 mt-2 flex gap-1 p-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
        {['active', 'future', 'done'].map((t) => (
          <button key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 h-8 rounded-lg text-[11px] uppercase tracking-wider transition ${tab === t ? 'bg-[var(--surface-hi)] text-[var(--fg)]' : 'text-[var(--muted)]'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Wedding hero - again */}
      <div className="mt-5">
        <WeddingHero onOpen={onOpenWedding} />
      </div>

      {/* Other goals */}
      <div className="px-5 mt-3 space-y-3">
        {GOALS.filter(g => g.id !== 'wedding').map((g) => {
          const pct = g.saved / g.target;
          const remaining = g.target - g.saved;
          const targetDate = new Date(g.date);
          const months = Math.max(1, Math.round((targetDate - TODAY) / (1000*60*60*24*30)));
          const perMonth = Math.ceil(remaining / months);
          return (
            <Tile key={g.id} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)]">
                    <Icon name={g.id === 'emergency' ? 'flame' : g.id === 'invest-1m' ? 'trend' : 'home'} size={15} />
                  </div>
                  <div>
                    <div className="text-[13px] text-[var(--fg)]">{g.label}</div>
                    <div className="text-[10px] text-[var(--muted)] font-mono mt-0.5">{targetDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</div>
                  </div>
                </div>
                <Pill tone={g.priority === 'high' ? 'warn' : 'muted'}>{g.priority}</Pill>
              </div>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="font-mono text-[14px] text-[var(--fg)]">
                  ₱{(g.saved/1000).toFixed(0)}K
                  <span className="text-[var(--muted)] text-[12px]"> / ₱{(g.target/1000).toFixed(0)}K</span>
                </span>
                <span className="font-mono text-[11px] text-[var(--muted)]">{Math.round(pct*100)}%</span>
              </div>
              <Bar value={g.saved} max={g.target} height={4} />
              <div className="text-[10px] text-[var(--muted)] font-mono mt-2.5">
                ₱{perMonth.toLocaleString()}/mo to reach target
              </div>
            </Tile>
          );
        })}
      </div>

      {/* Add goal */}
      <button className="mx-5 mt-4 w-[calc(100%-2.5rem)] h-12 rounded-2xl border border-dashed border-[var(--border-hi)] text-[var(--muted)] text-[13px] flex items-center justify-center gap-2 active:scale-[0.99] transition">
        <Icon name="plus" size={14} />
        New Goal
      </button>
    </div>
  );
};

// ─── Wedding Detail Sheet ────────────────────────────────────────────────────
const WeddingSheet = ({ onClose }) => {
  const wedding = GOALS.find(g => g.id === 'wedding');
  const { days, months } = weddingCountdown();
  const pct = wedding.saved / wedding.target;
  const remaining = wedding.target - wedding.saved;
  const perMonth = Math.ceil(remaining / months);

  return (
    <div className="absolute inset-0 bg-[var(--bg)] z-30 overflow-y-auto pb-28">
      {/* Drag handle */}
      <div className="sticky top-0 bg-[var(--bg)] z-10 pt-3 pb-2 px-5 flex items-center justify-between border-b border-[var(--border)]">
        <button onClick={onClose} className="text-[var(--muted)]">
          <Icon name="arrow" size={18} className="rotate-180" />
        </button>
        <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)]">Goal Detail</span>
        <button className="text-[var(--accent)] text-[12px] font-mono">EDIT</button>
      </div>

      {/* Hero */}
      <div className="px-5 pt-6 pb-4 text-center">
        <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--accent)] font-mono mb-2 flex items-center justify-center gap-2">
          <Icon name="ring" size={11} /> Primary Goal · 25 Feb 2027
        </div>
        <div style={{ fontFamily: 'var(--font-display)' }}
             className="text-[52px] leading-[1] text-[var(--fg)] tracking-tight italic">
          Wedding
        </div>
      </div>

      {/* Big ring */}
      <div className="flex justify-center my-4">
        <Ring value={wedding.saved} max={wedding.target} size={200} strokeWidth={10}
              label={
                <div className="text-center">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-1">saved</div>
                  <div className="font-mono text-[36px] text-[var(--fg)] leading-none tabular-nums">{Math.round(pct*100)}<span className="text-[18px] text-[var(--muted)]">%</span></div>
                  <div className="font-mono text-[11px] text-[var(--accent)] mt-2">₱{(wedding.saved/1000).toFixed(0)}K / ₱{(wedding.target/1000).toFixed(0)}K</div>
                </div>
              } />
      </div>

      {/* Stats row */}
      <div className="px-5 mt-4 grid grid-cols-3 gap-2">
        {[
          { l: 'days left', v: days },
          { l: 'per month', v: `${(perMonth/1000).toFixed(0)}K` },
          { l: 'remaining', v: `${(remaining/1000).toFixed(0)}K` },
        ].map((s, i) => (
          <div key={i} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 text-center">
            <div className="font-mono text-[20px] text-[var(--fg)] leading-none tabular-nums">{s.v}</div>
            <div className="text-[9px] uppercase tracking-[0.15em] text-[var(--muted)] mt-1.5">{s.l}</div>
          </div>
        ))}
      </div>

      {/* Budget breakdown */}
      <div className="px-5 mt-6">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3 flex items-center justify-between">
          <span>Budget Allocation</span>
          <span className="text-[var(--fg)] font-mono">₱{(wedding.target/1000).toFixed(0)}K</span>
        </div>
        <div className="space-y-2">
          {wedding.breakdown.map((b) => {
            const p = b.amount / wedding.target * 100;
            return (
              <div key={b.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-[13px] text-[var(--fg)]">{b.label}</span>
                  <span className="font-mono text-[13px] text-[var(--fg)] tabular-nums">₱{b.amount.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 bg-[var(--surface-hi)] rounded-full overflow-hidden">
                    <div className="h-full bg-[var(--accent)]" style={{ width: `${p}%` }} />
                  </div>
                  <span className="font-mono text-[10px] text-[var(--muted)] w-9 text-right">{p.toFixed(0)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action button */}
      <div className="px-5 mt-6">
        <button className="w-full h-12 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-medium text-[14px] flex items-center justify-center gap-2 active:scale-[0.99] transition">
          <Icon name="plus" size={14} />
          Allocate to Wedding Fund
        </button>
      </div>
    </div>
  );
};

// ─── Invest Screen ───────────────────────────────────────────────────────────
const InvestScreen = () => {
  const totalAllocated = INVESTMENTS.reduce((s, i) => s + i.allocation, 0);
  const ytdAvg = INVESTMENTS.reduce((s, i) => s + i.ytd * i.allocation, 0) / totalAllocated;
  const totalInvestSaved = SAVINGS.allocations.find(s => s.id === 'invest').amount;

  return (
    <div className="pb-28">
      <ScreenTitle eyebrow="Portfolio · May 2026" title="Investments" />

      {/* Portfolio total */}
      <div className="px-5">
        <div className="font-mono text-[var(--fg)] text-[44px] leading-none tracking-tight">
          <NumberRoll value={totalInvestSaved} prefix="₱" />
        </div>
        <div className="flex items-center gap-3 mt-2 text-[12px] font-mono">
          <span className="text-[var(--accent)] flex items-center gap-1">
            <Icon name="arrowUp" size={11} /> +{ytdAvg.toFixed(1)}% YTD
          </span>
          <span className="text-[var(--muted)]">·</span>
          <span className="text-[var(--muted)]">₱{totalAllocated.toLocaleString()}/mo contribution</span>
        </div>
      </div>

      {/* Allocation viz - treemap-ish */}
      <div className="mx-5 mt-5 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">Monthly Allocation</div>
        <div className="flex gap-1 h-20">
          {INVESTMENTS.map((inv, i) => {
            const w = inv.allocation / totalAllocated;
            const positive = inv.ytd > 0;
            return (
              <div key={inv.id}
                   style={{ flex: w }}
                   className="rounded-lg p-2 flex flex-col justify-between"
                   data-tt={inv.label}>
                <div className="w-full h-full rounded-lg p-2 flex flex-col justify-between"
                     style={{
                       background: i === 0 ? 'var(--accent)' :
                                   i === 1 ? 'oklch(0.45 0.05 200)' :
                                   i === 2 ? 'oklch(0.4 0.04 80)' :
                                   i === 3 ? 'oklch(0.35 0.03 280)' :
                                   'oklch(0.5 0.13 50)',
                       color: i === 0 ? 'var(--accent-fg)' : 'var(--fg)'
                     }}>
                  <div className="text-[9px] uppercase tracking-wider opacity-80 truncate">{inv.label.split(' ')[0]}</div>
                  <div className="font-mono text-[12px]">{(w*100).toFixed(0)}%</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Holdings list */}
      <div className="px-5 mt-5">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3 flex items-center justify-between">
          <span>Holdings</span>
          <span className="text-[var(--accent)]">+ Add</span>
        </div>
        <div className="space-y-2">
          {INVESTMENTS.map((inv) => (
            <Tile key={inv.id} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[13px] text-[var(--fg)]">{inv.label}</div>
                  <div className="text-[10px] text-[var(--muted)] font-mono mt-0.5 uppercase tracking-wider">{inv.type}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[13px] text-[var(--fg)] tabular-nums">₱{inv.allocation.toLocaleString()}</div>
                  <div className={`font-mono text-[10px] mt-0.5 ${inv.ytd > 0 ? 'text-[var(--accent)]' : 'text-[var(--danger)]'}`}>
                    {inv.ytd > 0 ? '+' : ''}{inv.ytd.toFixed(1)}% ytd
                  </div>
                </div>
              </div>
            </Tile>
          ))}
        </div>
      </div>

      {/* Suggested move */}
      <div className="mx-5 mt-5 p-4 rounded-2xl border border-dashed border-[var(--accent-border)] bg-[var(--accent-bg)]">
        <div className="flex items-start gap-3">
          <Icon name="spark" size={14} className="text-[var(--accent)] mt-0.5" />
          <div className="flex-1">
            <div className="text-[12px] text-[var(--accent)] font-mono uppercase tracking-wider mb-1">Suggested Move</div>
            <div className="text-[12px] text-[var(--fg)] leading-snug">
              Increase MP2 allocation by ₱5K/mo. Tax-free, 5-year lock — ideal once wedding is funded.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── You / Settings Screen ──────────────────────────────────────────────────
const YouScreen = ({ onTweaks }) => (
  <div className="pb-28">
    <ScreenTitle eyebrow="Personal" title="You" />

    {/* Profile card */}
    <div className="mx-5 p-5 bg-[var(--surface)] border border-[var(--border)] rounded-2xl flex items-center gap-4">
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--accent)] to-[oklch(0.5_0.15_200)] flex items-center justify-center text-[var(--accent-fg)] font-mono text-lg">J</div>
      <div className="flex-1">
        <div className="text-[15px] text-[var(--fg)]">Jonathan</div>
        <div className="text-[11px] text-[var(--muted)] font-mono mt-0.5">₱{(SAVINGS.current/1000).toFixed(0)}K total savings</div>
      </div>
      <button className="text-[var(--muted)]"><Icon name="settings" size={16} /></button>
    </div>

    {/* Quick stats */}
    <div className="px-5 mt-5">
      <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">Lifetime Snapshot</div>
      <div className="grid grid-cols-2 gap-3">
        <Tile className="p-4">
          <div className="font-mono text-[20px] text-[var(--fg)]">₱{(SAVINGS.current/1000).toFixed(0)}K</div>
          <div className="text-[10px] text-[var(--muted)] mt-1 uppercase tracking-wider">Net Worth</div>
        </Tile>
        <Tile className="p-4">
          <div className="font-mono text-[20px] text-[var(--accent)]">{Math.round(SAVINGS_RATE*100)}%</div>
          <div className="text-[10px] text-[var(--muted)] mt-1 uppercase tracking-wider">Save Rate</div>
        </Tile>
      </div>
    </div>

    {/* Settings list */}
    <div className="px-5 mt-6">
      <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">Preferences</div>
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl divide-y divide-[var(--border)]">
        {[
          { icon: 'settings', label: 'Tweaks', detail: 'Theme, density, font', action: onTweaks },
          { icon: 'calendar', label: 'Pay Period', detail: 'Monthly · 1st' },
          { icon: 'wallet', label: 'Currency', detail: 'PHP · ₱' },
          { icon: 'bell', label: 'Notifications', detail: 'On' },
          { icon: 'download', label: 'Export Data', detail: 'CSV · PDF' },
        ].map((row, i) => (
          <button key={i} onClick={row.action}
                  className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-[var(--surface-hi)] transition text-left">
            <div className="w-8 h-8 rounded-lg bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)] flex-shrink-0">
              <Icon name={row.icon} size={14} />
            </div>
            <div className="flex-1">
              <div className="text-[13px] text-[var(--fg)]">{row.label}</div>
              <div className="text-[10px] text-[var(--muted)] font-mono">{row.detail}</div>
            </div>
            <Icon name="arrow" size={14} className="text-[var(--muted)]" />
          </button>
        ))}
      </div>
    </div>
  </div>
);

Object.assign(window, {
  HomeScreen, SpendScreen, GoalsScreen, WeddingSheet, InvestScreen, YouScreen,
});

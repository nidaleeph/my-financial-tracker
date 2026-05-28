'use client';

import { useMemo, useState } from 'react';
import { Icon, NumberRoll, Pill, ScreenTitle, Tile } from '../components';
import type { IconName } from '../components';
import type { Expense, Goal, IncomeSource, LiquidAccount } from '@/lib/types';
import { useAppShell } from '@/app/(app)/shell-context';

const CATEGORY_COLORS: Record<string, string> = {
  vehicle: 'var(--accent)',
  giving: 'oklch(0.78 0.18 25)',
  family: 'oklch(0.72 0.12 50)',
  devices: 'oklch(0.7 0.1 200)',
  lifestyle: 'oklch(0.6 0.05 280)',
  wellness: 'oklch(0.7 0.13 150)',
};

const FILTERS = [
  'all',
  'vehicle',
  'giving',
  'family',
  'devices',
  'lifestyle',
  'wellness',
] as const;
type Filter = (typeof FILTERS)[number];

interface SpendScreenProps {
  expenses: Expense[];
  income: IncomeSource[];
  goals: Goal[];
  liquid: LiquidAccount[];
  totalIncome: number;
}

export function SpendScreen({
  expenses,
  income,
  goals,
  liquid,
  totalIncome,
}: SpendScreenProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const { openExpenseForm } = useAppShell();

  const totalExpenses = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const sorted = useMemo(() => [...expenses].sort((a, b) => b.amount - a.amount), [expenses]);
  const cats = useMemo(() => {
    const totals = expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});
    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const today = new Date();
  const reliefAmount = useMemo(() => {
    const oneYear = new Date(today);
    oneYear.setFullYear(today.getFullYear() + 2);
    return expenses
      .filter((e) => e.endDate && new Date(e.endDate) <= oneYear)
      .reduce((s, e) => s + e.amount, 0);
  }, [expenses, today]);

  // Per-bank breakdown of this month's flows.
  const bankFlow = useMemo(() => computeBankFlow(liquid, income, expenses, goals), [
    liquid,
    income,
    expenses,
    goals,
  ]);

  const bankLabel = (id: string) => liquid.find((b) => b.id === id)?.label ?? '—';

  return (
    <div className="pb-28 lg:pb-10">
      <div className="flex items-end justify-between px-5">
        <ScreenTitle eyebrow={`Fixed Expenses · ${monthLabel()}`} title="Where it goes" />
        <button
          onClick={() => openExpenseForm()}
          className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--accent)]"
        >
          <Icon name="plus" size={12} /> Add
        </button>
      </div>

      <div className="px-5">
        <div className="font-mono text-[var(--fg)] text-[44px] leading-none tracking-tight">
          <NumberRoll value={totalExpenses} prefix="₱" />
        </div>
        <div className="text-[12px] text-[var(--muted)] font-mono mt-2">
          {totalIncome > 0
            ? `${Math.round((totalExpenses / totalIncome) * 100)}% of income · `
            : ''}
          {expenses.length} commitments
        </div>
      </div>

      <div className="mx-5 mt-5 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">
          By Category
        </div>
        <div className="h-2 flex rounded-full overflow-hidden bg-[var(--surface-hi)]">
          {cats.map(([cat, amt]) => (
            <div
              key={cat}
              style={{
                width: `${(amt / totalExpenses) * 100}%`,
                background: CATEGORY_COLORS[cat] || 'var(--muted)',
              }}
            />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 lg:grid-cols-3 gap-y-1.5 gap-x-3">
          {cats.map(([cat, amt]) => (
            <div key={cat} className="flex items-center gap-2 text-[11px]">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: CATEGORY_COLORS[cat] || 'var(--muted)' }}
              />
              <span className="capitalize text-[var(--fg)] flex-1">{cat}</span>
              <span className="font-mono text-[var(--muted)]">
                ₱{(amt / 1000).toFixed(1)}K
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* By bank: per-bank monthly ledger */}
      {liquid.length > 0 && (
        <div className="mx-5 mt-5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3 flex items-center gap-2">
            By Bank · This Month
            <span className="text-[var(--muted)] normal-case tracking-normal">
              · in, out, contributions, projected balance
            </span>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {liquid.map((b) => {
              const f = bankFlow[b.id] ?? {
                start: b.amount,
                income: 0,
                expenses: 0,
                contributions: 0,
                incomeLines: [],
                expenseLines: [],
                contribLines: [],
              };
              const net = f.income - f.expenses - f.contributions;
              const projected = f.start + net;
              const lowAlert = projected < 0;
              return (
                <div
                  key={b.id}
                  className={`p-4 rounded-2xl border ${
                    lowAlert ? 'border-[var(--danger-border)]' : 'border-[var(--border)]'
                  } bg-[var(--surface)]`}
                >
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-[13px] text-[var(--fg)]">{b.label}</span>
                    <span className="font-mono text-[14px] text-[var(--fg)] tabular-nums">
                      ₱{f.start.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--muted)] font-mono uppercase tracking-wider mb-3">
                    starting balance
                  </div>
                  <BankRow
                    label="Income"
                    sign="+"
                    color="var(--accent)"
                    total={f.income}
                    lines={f.incomeLines}
                  />
                  <BankRow
                    label="Expenses"
                    sign="−"
                    color="var(--warn)"
                    total={f.expenses}
                    lines={f.expenseLines}
                  />
                  <BankRow
                    label="Goal contribs"
                    sign="−"
                    color="oklch(0.72 0.12 50)"
                    total={f.contributions}
                    lines={f.contribLines}
                  />
                  <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-baseline justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-mono">
                        Projected end of month
                      </div>
                      <div
                        className={`font-mono text-[18px] tabular-nums ${
                          lowAlert ? 'text-[var(--danger)]' : 'text-[var(--fg)]'
                        }`}
                      >
                        ₱{projected.toLocaleString()}
                      </div>
                    </div>
                    <div
                      className={`font-mono text-[12px] tabular-nums ${
                        net >= 0 ? 'text-[var(--accent)]' : 'text-[var(--danger)]'
                      }`}
                    >
                      {net >= 0 ? '+' : '−'}₱{Math.abs(net).toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="px-5 mt-6 flex gap-2 overflow-x-auto no-scrollbar">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-3 h-8 rounded-full text-[11px] font-medium uppercase tracking-wider transition ${
              filter === f
                ? 'bg-[var(--fg)] text-[var(--bg)]'
                : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--border)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="px-5 mt-4 space-y-2 lg:grid lg:grid-cols-2 lg:gap-2 lg:space-y-0">
        {sorted
          .filter((e) => filter === 'all' || e.category === filter)
          .map((e) => {
            const endDate = e.endDate ? new Date(e.endDate) : null;
            const monthsLeft = endDate
              ? Math.max(
                  0,
                  Math.round(
                    (endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30),
                  ),
                )
              : null;
            return (
              <Tile key={e.id} className="p-4" onClick={() => openExpenseForm(e.id)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)] flex-shrink-0">
                    <Icon name={e.icon as IconName} size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13px] text-[var(--fg)] truncate">{e.label}</span>
                      <span className="font-mono text-[14px] text-[var(--fg)] tabular-nums flex-shrink-0">
                        ₱{e.amount.toLocaleString()}
                        {e.cadence !== 'monthly' && (
                          <span className="text-[10px] text-[var(--muted)]">
                            /{e.cadence === 'annual' ? 'yr' : 'once'}
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-[10px] text-[var(--muted)] font-mono">
                        {dueLabel(e.cadence, e.dayOfMonth, e.startDate, today)}
                      </span>
                      {e.cadence !== 'monthly' && (
                        <Pill tone={e.cadence === 'one-off' ? 'warn' : 'default'}>
                          {e.cadence}
                        </Pill>
                      )}
                      {monthsLeft != null && endDate ? (
                        <span className="text-[10px] text-[var(--muted)] font-mono">
                          {monthsLeft}mo left · ends{' '}
                          {endDate.toLocaleDateString('en-US', {
                            month: 'short',
                            year: '2-digit',
                          })}
                        </span>
                      ) : (
                        <span className="text-[10px] text-[var(--muted)] font-mono">ongoing</span>
                      )}
                      {e.estimated && <Pill tone="muted">est</Pill>}
                    </div>
                    {/* Bank source chips */}
                    {e.splits.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {e.splits.map((s) => (
                          <span
                            key={s.id}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)]"
                          >
                            {bankLabel(s.liquidId)}{' '}
                            <span className="text-[var(--fg)]">
                              ₱{s.amount.toLocaleString()}
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg)] border border-dashed border-[var(--border)] text-[var(--muted)]">
                          unassigned — uses default bank
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Tile>
            );
          })}
      </div>

      {reliefAmount > 0 && (
        <div className="mx-5 mt-6 p-4 rounded-2xl border border-dashed border-[var(--accent-border)] bg-[var(--accent-bg)]">
          <div className="flex items-start gap-3">
            <Icon name="spark" size={14} className="text-[var(--accent)] mt-0.5" />
            <div className="flex-1">
              <div className="text-[12px] text-[var(--accent)] font-mono uppercase tracking-wider mb-1">
                Coming Free
              </div>
              <div className="text-[12px] text-[var(--fg)] leading-snug">
                <span className="font-mono text-[var(--accent)]">
                  ₱{reliefAmount.toLocaleString()}/mo
                </span>{' '}
                released over the next 24 months as commitments end.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Per-bank monthly aggregation. Default bank fallback for items without splits.
interface BankLine {
  label: string;
  amount: number;
}
interface BankFlow {
  start: number;
  income: number;
  expenses: number;
  contributions: number;
  incomeLines: BankLine[];
  expenseLines: BankLine[];
  contribLines: BankLine[];
}
function computeBankFlow(
  liquid: LiquidAccount[],
  income: IncomeSource[],
  expenses: Expense[],
  goals: Goal[],
): Record<string, BankFlow> {
  const out: Record<string, BankFlow> = {};
  for (const b of liquid) {
    out[b.id] = {
      start: b.amount,
      income: 0,
      expenses: 0,
      contributions: 0,
      incomeLines: [],
      expenseLines: [],
      contribLines: [],
    };
  }
  const defaultBank = liquid[0]?.id ?? null;

  for (const i of income) {
    if (i.splits.length > 0) {
      for (const s of i.splits) {
        if (!out[s.liquidId]) continue;
        out[s.liquidId].income += s.amount;
        out[s.liquidId].incomeLines.push({ label: i.label, amount: s.amount });
      }
    } else if (defaultBank && out[defaultBank]) {
      out[defaultBank].income += i.amount;
      out[defaultBank].incomeLines.push({ label: i.label, amount: i.amount });
    }
  }
  for (const e of expenses) {
    if (e.cadence !== 'monthly') continue; // bank ledger is "this month" — annual/one-off shown elsewhere
    if (e.splits.length > 0) {
      for (const s of e.splits) {
        if (!out[s.liquidId]) continue;
        out[s.liquidId].expenses += s.amount;
        out[s.liquidId].expenseLines.push({ label: e.label, amount: s.amount });
      }
    } else if (defaultBank && out[defaultBank]) {
      out[defaultBank].expenses += e.amount;
      out[defaultBank].expenseLines.push({ label: e.label, amount: e.amount });
    }
  }
  for (const g of goals) {
    for (const c of g.contributions) {
      if (!out[c.liquidId]) continue;
      out[c.liquidId].contributions += c.amount;
      out[c.liquidId].contribLines.push({ label: g.label, amount: c.amount });
    }
  }
  return out;
}

function BankRow({
  label,
  sign,
  color,
  total,
  lines,
}: {
  label: string;
  sign: string;
  color: string;
  total: number;
  lines: BankLine[];
}) {
  return (
    <div className="mb-2 last:mb-0">
      <div className="flex items-baseline justify-between text-[11px] font-mono">
        <span className="text-[var(--muted)] uppercase tracking-wider">{label}</span>
        <span className="tabular-nums" style={{ color }}>
          {sign}₱{total.toLocaleString()}
        </span>
      </div>
      {lines.length > 0 && (
        <div className="text-[10px] text-[var(--muted)] font-mono leading-snug mt-0.5 truncate">
          {lines
            .map((l) => `${l.label} ₱${(l.amount / 1000).toFixed(l.amount >= 10000 ? 0 : 1)}K`)
            .join(' · ')}
        </div>
      )}
    </div>
  );
}

function monthLabel() {
  return new Date()
    .toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    .replace(' ', ' ');
}

// Human-readable "due" line per cadence.
function dueLabel(
  cadence: string,
  day: number,
  startDate: string | null,
  today: Date,
): string {
  const ord = (n: number) => {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };
  if (cadence === 'monthly') {
    const daysInThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const dayThisMonth = Math.min(day, daysInThisMonth);
    if (today.getDate() > dayThisMonth) return `due ${ord(day)} · paid this month`;
    if (today.getDate() === dayThisMonth) return `due today (${ord(day)})`;
    return `due ${ord(day)} · in ${dayThisMonth - today.getDate()}d`;
  }
  if (cadence === 'annual' && startDate) {
    const d = new Date(startDate);
    return `annual · ${d.toLocaleDateString('en-US', { month: 'short' })} ${ord(day)}`;
  }
  if (cadence === 'one-off' && startDate) {
    const d = new Date(startDate);
    return `one-off · ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }
  return '';
}

'use client';

import { useState } from 'react';
import { Icon, ScreenTitle, Sparkline } from '../components';
import type { ForecastRow, Goal, LiquidAccount } from '@/lib/types';

interface Props {
  forecast: ForecastRow[];
  liquid: LiquidAccount[];
  goals: Goal[];
  startingNetWorth: number;
  lastSettledDate: string | null;
}

export function ForecastScreen({
  forecast,
  liquid,
  goals,
  startingNetWorth,
  lastSettledDate,
}: Props) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [limit, setLimit] = useState(12);

  // Expand all / collapse all
  const allExpanded = visibleAllExpanded(forecast.slice(0, 12), expanded);
  const toggleAll = () => {
    if (allExpanded) {
      setExpanded({});
    } else {
      const next: Record<string, boolean> = {};
      for (const r of forecast.slice(0, limit)) next[r.date] = true;
      setExpanded(next);
    }
  };

  if (forecast.length === 0) {
    return (
      <div className="pb-28 lg:pb-10">
        <ScreenTitle eyebrow="Net Worth · Projection" title="Forecast" />
        <div className="px-5 text-[13px] text-[var(--muted)]">No forecast available.</div>
      </div>
    );
  }

  const visible = forecast.slice(0, limit);
  const last = forecast[forecast.length - 1];
  const oneYear = forecast[Math.min(11, forecast.length - 1)];
  const balances = [startingNetWorth, ...forecast.map((r) => r.total)];
  const gain = (last?.total ?? startingNetWorth) - startingNetWorth;
  const bankLabel = (id: string) => liquid.find((b) => b.id === id)?.label ?? '—';
  const goalLabel = (id: string) => goals.find((g) => g.id === id)?.label ?? '—';

  const toggleRow = (date: string) =>
    setExpanded((prev) => ({ ...prev, [date]: !prev[date] }));

  return (
    <div className="pb-28 lg:pb-10">
      <div className="flex items-end justify-between px-5">
        <ScreenTitle
          eyebrow={lastSettledDate ? `Last settled · ${lastSettledDate}` : 'No settlements yet'}
          title="Forecast"
        />
        <button
          onClick={toggleAll}
          className="mb-3 px-3 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[11px] font-mono uppercase tracking-wider text-[var(--fg)]"
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {/* Trajectory headline */}
      <div className="mx-5 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4">
        <div className="flex items-baseline justify-between mb-2">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-mono">
              In 12 months
            </div>
            <div className="font-mono text-[var(--accent)] text-[26px] leading-none tracking-tight">
              ₱{oneYear ? Math.round(oneYear.total).toLocaleString() : '—'}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-mono">
              At {last?.monthLabel}
            </div>
            <div className="font-mono text-[var(--fg)] text-[14px] tabular-nums">
              ₱{Math.round(last?.total ?? 0).toLocaleString()}
            </div>
            <div className="text-[10px] text-[var(--accent)] font-mono">
              +₱{Math.round(gain).toLocaleString()} growth
            </div>
          </div>
        </div>
        <Sparkline data={balances} width={300} height={48} accent="var(--accent)" />
      </div>

      {/* Per-month list with collapsible details */}
      <div className="mx-5 mt-4 space-y-2">
        {visible.map((r, i) => {
          // Starting bank balances for this row = ending balances of prior row
          // (or current liquid balances if this is the first row).
          const priorBalances =
            i === 0
              ? Object.fromEntries(liquid.map((b) => [b.id, b.amount]))
              : forecast[i - 1].liquidByBank;
          return (
            <MonthCard
              key={r.date}
              row={r}
              priorBalances={priorBalances}
              liquid={liquid}
              expanded={!!expanded[r.date]}
              onToggle={() => toggleRow(r.date)}
              bankLabel={bankLabel}
              goalLabel={goalLabel}
            />
          );
        })}
      </div>

      {limit < forecast.length && (
        <div className="px-5 mt-4">
          <button
            onClick={() => setLimit(Math.min(forecast.length, limit + 12))}
            className="w-full h-11 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--fg)] text-[12px] font-mono uppercase tracking-wider"
          >
            Show next 12 ({forecast.length - limit} remaining)
          </button>
        </div>
      )}
    </div>
  );
}

function MonthCard({
  row,
  priorBalances,
  liquid,
  expanded,
  onToggle,
  bankLabel,
  goalLabel,
}: {
  row: ForecastRow;
  priorBalances: Record<string, number>;
  liquid: LiquidAccount[];
  expanded: boolean;
  onToggle: () => void;
  bankLabel: (id: string) => string;
  goalLabel: (id: string) => string;
}) {
  // Per-bank flow aggregates derived from the row's split details.
  const perBank = (() => {
    const out: Record<string, { income: number; expenses: number; contrib: number }> = {};
    for (const b of liquid) out[b.id] = { income: 0, expenses: 0, contrib: 0 };
    for (const f of row.incomeFlows) for (const s of f.splits) if (out[s.liquidId]) out[s.liquidId].income += s.amount;
    for (const f of row.expenseFlows) for (const s of f.splits) if (out[s.liquidId]) out[s.liquidId].expenses += s.amount;
    for (const f of row.contributionFlows) for (const s of f.splits) if (out[s.liquidId]) out[s.liquidId].contrib += s.amount;
    return out;
  })();
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
      {/* Header — always visible */}
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center gap-3 active:bg-[var(--surface-hi)] transition"
      >
        <Icon
          name="arrow"
          size={14}
          className={`text-[var(--muted)] transition ${expanded ? 'rotate-90' : ''}`}
        />
        <div className="flex-1 text-left">
          <div className="text-[13px] text-[var(--fg)]">End of {row.monthLabel}</div>
          <div className="text-[10px] text-[var(--muted)] font-mono mt-0.5">
            +₱{Math.round(row.income).toLocaleString()} in · −₱
            {Math.round(row.expenses).toLocaleString()} out
            {row.contributionFlows.length > 0 && (
              <>
                {' · '}
                <span className="text-[var(--accent)]">
                  ₱
                  {Math.round(
                    row.contributionFlows.reduce((s, c) => s + c.amount, 0),
                  ).toLocaleString()}{' '}
                  to goals
                </span>
              </>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-[15px] text-[var(--fg)] tabular-nums">
            ₱{Math.round(row.total).toLocaleString()}
          </div>
          <div
            className={`text-[10px] font-mono ${
              row.net >= 0 ? 'text-[var(--accent)]' : 'text-[var(--danger)]'
            }`}
          >
            {row.net >= 0 ? '+' : '−'}₱{Math.abs(Math.round(row.net)).toLocaleString()}
          </div>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-[var(--border)] bg-[var(--bg)]/40">
          {/* Bucket or bank summary */}
          <div className="pt-3 mb-3 grid grid-cols-3 gap-2 text-[11px] font-mono">
            <Stat label="Liquid" value={row.liquid} />
            <Stat label="Goals" value={row.goals} />
            <Stat label="Invest" value={row.investments} />
          </div>

          {liquid.length > 0 && (
            <div className="mb-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-mono mb-3">
                Per-bank ledger · start → in/out/contribs → end
              </div>
              <div className="space-y-3">
                {liquid.map((a) => {
                  const start = priorBalances[a.id] ?? 0;
                  const end = row.liquidByBank[a.id] ?? 0;
                  const pb = perBank[a.id] ?? { income: 0, expenses: 0, contrib: 0 };
                  const net = pb.income - pb.expenses - pb.contrib;
                  const negative = end < 0;
                  return (
                    <div
                      key={a.id}
                      className={`p-3 rounded-lg border ${
                        negative ? 'border-[var(--danger-border)]' : 'border-[var(--border)]'
                      } bg-[var(--bg)]`}
                    >
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="text-[12px] text-[var(--fg)]">{a.label}</span>
                        <span className="font-mono text-[10px] text-[var(--muted)] uppercase tracking-wider">
                          {net >= 0 ? '+' : '−'}₱{Math.abs(net).toLocaleString()} this mo
                        </span>
                      </div>
                      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1 text-[11px] font-mono tabular-nums">
                        <span className="text-[var(--muted)]">₱{start.toLocaleString()}</span>
                        <span className="text-[var(--muted)] text-[10px]">→</span>
                        <span className="text-center">
                          {pb.income > 0 && (
                            <span className="text-[var(--accent)]">
                              +{pb.income.toLocaleString()}
                            </span>
                          )}
                          {pb.expenses > 0 && (
                            <span className="text-[var(--warn)]">
                              {pb.income > 0 ? ' ' : ''}−{pb.expenses.toLocaleString()}
                            </span>
                          )}
                          {pb.contrib > 0 && (
                            <span style={{ color: 'oklch(0.72 0.12 50)' }}>
                              {pb.income > 0 || pb.expenses > 0 ? ' ' : ''}−
                              {pb.contrib.toLocaleString()}
                            </span>
                          )}
                        </span>
                        <span className="text-[var(--muted)] text-[10px]">=</span>
                        <span
                          className={`text-right ${
                            negative ? 'text-[var(--danger)]' : 'text-[var(--fg)]'
                          }`}
                        >
                          ₱{end.toLocaleString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 mt-2 text-[9px] uppercase tracking-wider text-[var(--muted)] font-mono">
                        <span>Start</span>
                        <span className="text-center">In · Out · Contribs</span>
                        <span className="text-right">End</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {row.incomeFlows.length > 0 && (
            <FlowGroup title="Income in" flows={row.incomeFlows} bankLabel={bankLabel} sign="+" tone="accent" />
          )}
          {row.expenseFlows.length > 0 && (
            <FlowGroup title="Expenses out" flows={row.expenseFlows} bankLabel={bankLabel} sign="−" tone="warn" />
          )}
          {row.contributionFlows.length > 0 && (
            <FlowGroup
              title="Goal contributions"
              flows={row.contributionFlows}
              bankLabel={bankLabel}
              sign="→"
              tone="accent"
              showGoal
              goalLabel={goalLabel}
            />
          )}

          {Object.keys(row.goalsByGoal).length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
              <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-mono mb-2">
                Goals · saved at end of month
              </div>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-[11px] font-mono">
                {Object.entries(row.goalsByGoal).map(([gid, v]) => (
                  <div key={gid} className="flex justify-between">
                    <span className="text-[var(--muted)]">{goalLabel(gid)}</span>
                    <span className="text-[var(--fg)] tabular-nums">
                      ₱{Math.round(v).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function visibleAllExpanded(rows: ForecastRow[], expanded: Record<string, boolean>) {
  if (rows.length === 0) return false;
  return rows.every((r) => expanded[r.date]);
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
      <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">{label}</div>
      <div className="font-mono text-[13px] text-[var(--fg)] tabular-nums">
        ₱{Math.round(value).toLocaleString()}
      </div>
    </div>
  );
}

function FlowGroup({
  title,
  flows,
  bankLabel,
  sign,
  tone,
  showGoal,
  goalLabel,
}: {
  title: string;
  flows: { sourceId: string; label: string; amount: number; splits: { liquidId: string; amount: number }[] }[];
  bankLabel: (id: string) => string;
  sign: string;
  tone: 'accent' | 'warn';
  showGoal?: boolean;
  goalLabel?: (id: string) => string;
}) {
  const color = tone === 'accent' ? 'var(--accent)' : 'var(--warn)';
  return (
    <div className="mt-3 p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
      <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-mono mb-2">
        {title}
      </div>
      <div className="space-y-2">
        {flows.map((f) => (
          <div key={f.sourceId}>
            <div className="flex items-baseline justify-between text-[12px] mb-0.5">
              <span className="text-[var(--fg)]">
                {showGoal && goalLabel ? goalLabel(f.sourceId) : f.label}
              </span>
              <span className="font-mono tabular-nums" style={{ color }}>
                {sign}₱{Math.round(f.amount).toLocaleString()}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {f.splits.map((s, i) => (
                <span
                  key={i}
                  className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)]"
                >
                  {bankLabel(s.liquidId)}{' '}
                  <span className="text-[var(--fg)]">₱{s.amount.toLocaleString()}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

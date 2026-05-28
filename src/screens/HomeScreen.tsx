'use client';

import Link from 'next/link';
import { Bar, Icon, NumberRoll, Sparkline, StatusDot, Tile } from '../components';
import type { IconName } from '../components';
import type {
  Expense,
  Goal,
  IncomeSource,
  LiquidAccount,
  NetWorth,
  Profile,
} from '@/lib/types';
import { WeddingHero } from './WeddingHero';
import { useAppShell } from '@/app/(app)/shell-context';

interface HomeScreenProps {
  profile: Profile;
  goals: Goal[];
  income: IncomeSource[];
  expenses: Expense[];
  liquid: LiquidAccount[];
  netWorth: NetWorth;
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  savingsRate: number;
}

const LIQUID_ICONS: Record<string, IconName> = {
  bank: 'wallet',
  wallet: 'phone',
  cash: 'hand',
};

const GOAL_ICONS: Record<string, IconName> = {
  wedding: 'ring',
  emergency: 'flame',
  'invest-1m': 'trend',
  'house-down': 'home',
};

export function HomeScreen({
  profile,
  goals,
  income,
  expenses,
  liquid,
  netWorth,
  totalIncome,
  totalExpenses,
  netCashFlow,
  savingsRate,
}: HomeScreenProps) {
  const { openWeddingSheet, openLiquidForm, openIncomeForm, openExpenseForm } = useAppShell();
  const wedding = goals.find((g) => g.id === 'wedding' || g.priority === 'primary');
  const greeting = greetingForNow();
  // Tithes / giving — computed from real expenses with category === 'giving'
  const giving = expenses.filter((e) => e.category === 'giving');
  const givingMonthly = giving.reduce((s, e) => s + e.amount, 0);
  const givingPctOfIncome = totalIncome > 0 ? (givingMonthly / totalIncome) * 100 : 0;
  const monthLabel = new Date()
    .toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    .toUpperCase()
    .replace(' ', ' · ');

  return (
    <div className="pb-28 lg:pb-10">
      {/* Header */}
      <div className="px-5 pt-3 pb-2 flex items-center justify-between">
        <div>
          <div className="text-[11px] text-[var(--muted)] font-mono">{monthLabel}</div>
          <div className="text-[20px] text-[var(--fg)] tracking-tight">
            Good {greeting}, {profile.name}
          </div>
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

      {/* Net Worth — three buckets, no double-counting */}
      <NetWorthCard nw={netWorth} />

      {/* Cash flow headline */}
      <div className="px-5 py-4">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono flex items-center gap-2 mb-2">
          <StatusDot /> Cash Flow · This Month
        </div>
        <div className="font-mono text-[var(--accent)] text-[52px] leading-none tracking-tight">
          <NumberRoll value={netCashFlow} prefix={netCashFlow >= 0 ? '+₱' : '₱'} />
        </div>
        <div className="text-[12px] text-[var(--muted)] font-mono mt-2">
          ₱{totalIncome.toLocaleString()} in · ₱{totalExpenses.toLocaleString()} out ·{' '}
          {Math.round(savingsRate * 100)}% saved · paid last day of month
        </div>
      </div>

      {/* Liquid Cash — money you can pull anytime */}
      <div className="px-5 mt-2">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-1">
                Available Now · Liquid
              </div>
              <div className="font-mono text-[var(--fg)] text-[34px] leading-none tracking-tight">
                <NumberRoll value={netWorth.liquid} prefix="₱" />
              </div>
            </div>
            <button
              onClick={() => openLiquidForm()}
              className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] inline-flex items-center gap-1.5"
            >
              <Icon name="plus" size={12} /> Add
            </button>
          </div>
          {liquid.length === 0 ? (
            <div className="text-[12px] text-[var(--muted)] font-mono">
              No accounts yet — add a bank, e-wallet, or cash on hand.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {liquid.map((a) => (
                <button
                  key={a.id}
                  onClick={() => openLiquidForm(a.id)}
                  className="text-left p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] active:scale-[0.99] transition"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon
                      name={(a.icon as IconName) || LIQUID_ICONS[a.type] || 'wallet'}
                      size={13}
                      className="text-[var(--muted)]"
                    />
                    <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] font-mono">
                      {a.type}
                    </span>
                  </div>
                  <div className="text-[12px] text-[var(--fg)] truncate">{a.label}</div>
                  <div className="font-mono text-[14px] text-[var(--fg)] tabular-nums mt-0.5">
                    ₱{a.amount.toLocaleString()}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Two-column on desktop: wedding | KPI + giving + insights */}
      <div className="px-5 mt-5 grid gap-5 lg:grid-cols-2">
        {wedding && (
          <div className="lg:row-span-2">
            <WeddingHero
              goal={wedding}
              netCashFlow={netCashFlow}
              onOpen={() => openWeddingSheet(wedding.id)}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Tile className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Icon name="arrowDown" size={14} className="text-[var(--accent)]" />
              <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] font-mono">
                Income
              </span>
            </div>
            <div className="font-mono text-[22px] text-[var(--fg)] tabular-nums">
              ₱{(totalIncome / 1000).toFixed(0)}K
            </div>
            <Sparkline data={[280, 285, 290, 290, 294, 294]} width={120} height={20} />
          </Tile>
          <Tile className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Icon name="arrowUp" size={14} className="text-[var(--warn)]" />
              <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--muted)] font-mono">
                Expenses
              </span>
            </div>
            <div className="font-mono text-[22px] text-[var(--fg)] tabular-nums">
              ₱{(totalExpenses / 1000).toFixed(0)}K
            </div>
            <Sparkline
              data={[88, 90, 92, 92, 94, 94]}
              width={120}
              height={20}
              accent="var(--warn)"
            />
          </Tile>
        </div>

        {/* Giving callout — dynamic from category='giving' expenses */}
        {giving.length > 0 && (
          <div className="lg:col-start-2">
            <button
              onClick={() => giving[0] && openExpenseForm(giving[0].id)}
              className="w-full text-left relative overflow-hidden rounded-2xl p-4 border active:scale-[0.99] transition"
              style={{
                background:
                  'linear-gradient(135deg, oklch(0.78 0.18 25 / 0.08), oklch(0.78 0.18 25 / 0.02))',
                borderColor: 'oklch(0.78 0.18 25 / 0.25)',
              }}
            >
              <div className="absolute -bottom-8 -right-6 opacity-10 pointer-events-none">
                <Icon name="heart" size={120} strokeWidth={1} />
              </div>
              <div className="relative flex items-center gap-3 mb-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{
                    background: 'oklch(0.78 0.18 25 / 0.15)',
                    color: 'oklch(0.78 0.18 25)',
                  }}
                >
                  <Icon name="heart" size={15} />
                </div>
                <div className="flex-1">
                  <div
                    className="text-[10px] uppercase tracking-[0.2em] font-mono"
                    style={{ color: 'oklch(0.78 0.18 25)' }}
                  >
                    {giving.length === 1
                      ? giving[0].label.toUpperCase()
                      : 'Giving · Sacred First'}
                  </div>
                  <div className="text-[12px] text-[var(--muted)] mt-0.5 font-mono">
                    {totalIncome > 0
                      ? `${givingPctOfIncome.toFixed(1)}% of monthly income`
                      : 'add income to see %'}
                  </div>
                </div>
              </div>
              <div className="relative flex items-baseline justify-between">
                <span className="font-mono text-[26px] text-[var(--fg)] tabular-nums leading-none">
                  ₱{givingMonthly.toLocaleString()}
                  <span className="text-[14px] text-[var(--muted)]">/mo</span>
                </span>
                <span
                  className="font-mono text-[11px]"
                  style={{ color: 'oklch(0.78 0.18 25)' }}
                >
                  ₱{(givingMonthly * 12 / 1000).toFixed(0)}K/yr
                </span>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Goals strip */}
      <div className="mt-6">
        <div className="px-5 flex items-center justify-between mb-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono">
            Active Goals
          </span>
          <a href="/goals" className="text-[11px] text-[var(--accent)] font-mono">
            View all →
          </a>
        </div>
        <div className="flex gap-3 px-5 overflow-x-auto no-scrollbar pb-2 lg:grid lg:grid-cols-4">
          {goals.slice(0, 4).map((g) => {
            const pct = g.targetAmount > 0 ? g.savedAmount / g.targetAmount : 0;
            return (
              <div
                key={g.id}
                className="flex-shrink-0 w-[148px] lg:w-auto bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-3.5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-8 h-8 rounded-lg bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)]">
                    <Icon name={(GOAL_ICONS[g.id] as IconName) || 'target'} size={14} />
                  </div>
                  <span className="text-[10px] text-[var(--muted)] font-mono">
                    {Math.round(pct * 100)}%
                  </span>
                </div>
                <div className="text-[12px] text-[var(--fg)] mb-1 leading-tight">{g.label}</div>
                <div className="text-[10px] text-[var(--muted)] font-mono mb-2">
                  ₱{(g.targetAmount / 1000).toFixed(0)}K target
                </div>
                <Bar value={g.savedAmount} max={g.targetAmount} height={3} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Income sources — manage splits per bank */}
      <IncomeSection income={income} liquid={liquid} onEdit={openIncomeForm} />

      {/* Pointer to the dedicated forecast page */}
      <div className="px-5 mt-6">
        <Link
          href="/forecast"
          className="block bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-bg)] flex items-center justify-center text-[var(--accent)]">
              <Icon name="chart" size={15} />
            </div>
            <div className="flex-1">
              <div className="text-[13px] text-[var(--fg)]">Net Worth Forecast →</div>
              <div className="text-[11px] text-[var(--muted)] font-mono">
                36-month projection · per-bank, per-goal breakdown per month
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

function IncomeSection({
  income,
  liquid,
  onEdit,
}: {
  income: IncomeSource[];
  liquid: LiquidAccount[];
  onEdit: (id?: string) => void;
}) {
  const bankLabel = (id: string) => liquid.find((b) => b.id === id)?.label ?? '—';
  return (
    <div className="px-5 mt-6">
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono">
          Income Sources · Per Bank
        </span>
        <button
          onClick={() => onEdit()}
          className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] inline-flex items-center gap-1.5"
        >
          <Icon name="plus" size={12} /> Add
        </button>
      </div>
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl divide-y divide-[var(--border)]">
        {income.length === 0 ? (
          <div className="p-4 text-[12px] text-[var(--muted)] font-mono">
            No income yet — add one to drive the forecast.
          </div>
        ) : (
          income.map((i) => (
            <button
              key={i.id}
              onClick={() => onEdit(i.id)}
              className="w-full text-left p-4 active:bg-[var(--surface-hi)] transition"
            >
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="text-[13px] text-[var(--fg)]">{i.label}</span>
                <span className="font-mono text-[14px] text-[var(--fg)] tabular-nums">
                  ₱{i.amount.toLocaleString()}/mo
                </span>
              </div>
              {i.splits.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {i.splits.map((s) => (
                    <span
                      key={s.id}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)]"
                    >
                      {bankLabel(s.liquidId)}{' '}
                      <span className="text-[var(--fg)]">₱{s.amount.toLocaleString()}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-[10px] text-[var(--muted)] font-mono">
                  No bank split — uses default account in forecast
                </div>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

function NetWorthCard({ nw }: { nw: NetWorth }) {
  return (
    <div className="px-5 pt-4">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-1">
              Net Worth
            </div>
            <div className="font-mono text-[var(--fg)] text-[34px] leading-none tracking-tight">
              <NumberRoll value={nw.total} prefix="₱" />
            </div>
          </div>
        </div>
        {/* Stacked bar */}
        <div className="h-2 flex rounded-full overflow-hidden bg-[var(--surface-hi)] mb-2">
          <div
            style={{
              width: `${nw.total > 0 ? (nw.liquid / nw.total) * 100 : 0}%`,
              background: 'var(--accent)',
            }}
          />
          <div
            style={{
              width: `${nw.total > 0 ? (nw.goals / nw.total) * 100 : 0}%`,
              background: 'oklch(0.72 0.12 50)',
            }}
          />
          <div
            style={{
              width: `${nw.total > 0 ? (nw.investments / nw.total) * 100 : 0}%`,
              background: 'oklch(0.7 0.1 200)',
            }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
          <NWLegend label="Liquid" amount={nw.liquid} color="var(--accent)" />
          <NWLegend label="Goals" amount={nw.goals} color="oklch(0.72 0.12 50)" />
          <NWLegend label="Invest" amount={nw.investments} color="oklch(0.7 0.1 200)" />
        </div>
      </div>
    </div>
  );
}

function NWLegend({ label, amount, color }: { label: string; amount: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
      <span className="text-[var(--muted)]">{label}</span>
      <span className="text-[var(--fg)] tabular-nums ml-auto">
        ₱{(amount / 1000).toFixed(0)}K
      </span>
    </div>
  );
}

function greetingForNow() {
  const h = new Date().getHours();
  if (h < 5) return 'evening';
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'evening';
}

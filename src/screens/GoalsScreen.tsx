'use client';

import { useState } from 'react';
import { Bar, Icon, Pill, ScreenTitle, Tile } from '../components';
import type { IconName, PillTone } from '../components';
import type { Goal, GoalKind } from '@/lib/types';
import { goalPace } from '@/lib/derived';
import { WeddingHero } from './WeddingHero';
import { useAppShell } from '@/app/(app)/shell-context';

const GOAL_ICONS: Record<string, IconName> = {
  emergency: 'flame',
  'invest-1m': 'trend',
  'house-down': 'home',
  wedding: 'ring',
};

const PRIORITY_TONE: Record<string, PillTone> = {
  primary: 'accent',
  high: 'warn',
  medium: 'muted',
  future: 'muted',
};

const KIND_TONE: Record<GoalKind, PillTone> = {
  spending: 'danger',
  saving: 'accent',
  investment: 'default',
};

type TabKey = 'active' | 'future' | 'done';

interface GoalsScreenProps {
  goals: Goal[];
  netCashFlow: number;
}

export function GoalsScreen({ goals, netCashFlow }: GoalsScreenProps) {
  const [tab, setTab] = useState<TabKey>('active');
  const { openWeddingSheet, openGoalForm } = useAppShell();

  const primary = goals.find((g) => g.priority === 'primary');
  const others = goals.filter((g) => g !== primary);
  const filtered = others.filter((g) => {
    const pct = g.targetAmount > 0 ? g.savedAmount / g.targetAmount : 0;
    if (tab === 'done') return pct >= 1;
    if (tab === 'future') return g.priority === 'future';
    return g.priority !== 'future' && pct < 1;
  });

  return (
    <div className="pb-28 lg:pb-10">
      <div className="flex items-end justify-between px-5">
        <ScreenTitle eyebrow={`${goals.length} goals tracked`} title="Goals" />
        <button
          onClick={() => openGoalForm()}
          className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--accent)]"
        >
          <Icon name="plus" size={12} /> New
        </button>
      </div>

      <div className="px-5 mt-2 flex gap-1 p-1 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
        {(['active', 'future', 'done'] as TabKey[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 h-8 rounded-lg text-[11px] uppercase tracking-wider transition ${
              tab === t
                ? 'bg-[var(--surface-hi)] text-[var(--fg)]'
                : 'text-[var(--muted)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {primary && (
        <div className="px-5 mt-5">
          <WeddingHero
            goal={primary}
            netCashFlow={netCashFlow}
            onOpen={() => openWeddingSheet(primary.id)}
          />
        </div>
      )}

      <div className="px-5 mt-3 grid gap-3 lg:grid-cols-2">
        {filtered.map((g) => {
          const pct = g.targetAmount > 0 ? g.savedAmount / g.targetAmount : 0;
          const { perMonth } = goalPace(g);
          const targetDate = new Date(g.targetDate);
          return (
            <Tile key={g.id} className="p-4" onClick={() => openGoalForm(g.id)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)]">
                    <Icon name={GOAL_ICONS[g.id] || (g.icon as IconName) || 'target'} size={15} />
                  </div>
                  <div>
                    <div className="text-[13px] text-[var(--fg)]">{g.label}</div>
                    <div className="text-[10px] text-[var(--muted)] font-mono mt-0.5">
                      {targetDate.toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1 items-end">
                  <Pill tone={PRIORITY_TONE[g.priority] || 'muted'}>{g.priority}</Pill>
                  <Pill tone={KIND_TONE[g.kind] || 'muted'}>{g.kind}</Pill>
                </div>
              </div>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="font-mono text-[14px] text-[var(--fg)]">
                  ₱{(g.savedAmount / 1000).toFixed(0)}K
                  <span className="text-[var(--muted)] text-[12px]">
                    {' '}
                    / ₱{(g.targetAmount / 1000).toFixed(0)}K
                  </span>
                </span>
                <span className="font-mono text-[11px] text-[var(--muted)]">
                  {Math.round(pct * 100)}%
                </span>
              </div>
              <Bar value={g.savedAmount} max={g.targetAmount} height={4} />
              <div className="text-[10px] text-[var(--muted)] font-mono mt-2.5">
                ₱{perMonth.toLocaleString()}/mo to reach target
                {g.kind === 'spending' && (
                  <span className="text-[var(--danger)]"> · spend, not save</span>
                )}
              </div>
            </Tile>
          );
        })}
      </div>

      <button
        onClick={() => openGoalForm()}
        className="mx-5 mt-4 w-[calc(100%-2.5rem)] h-12 rounded-2xl border border-dashed border-[var(--border-hi)] text-[var(--muted)] text-[13px] flex items-center justify-center gap-2 active:scale-[0.99] transition"
      >
        <Icon name="plus" size={14} />
        New Goal
      </button>
    </div>
  );
}

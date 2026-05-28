'use client';

import { Icon, Ring } from '../components';
import type { Goal, GoalBreakdownItem } from '@/lib/types';
import { goalCountdown, goalPace } from '@/lib/derived';
import { useAppShell } from '@/app/(app)/shell-context';

interface WeddingSheetProps {
  goal: Goal;
  breakdown: GoalBreakdownItem[];
  onClose: () => void;
}

export function WeddingSheet({ goal, breakdown, onClose }: WeddingSheetProps) {
  const { days } = goalCountdown(goal.targetDate);
  const { perMonth, remaining } = goalPace(goal);
  const pct = goal.targetAmount > 0 ? goal.savedAmount / goal.targetAmount : 0;
  const { openGoalForm, openAllocateForm } = useAppShell();
  const dateLabel = new Date(goal.targetDate).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm flex items-stretch lg:items-center lg:justify-center"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg)] w-full lg:max-w-2xl lg:rounded-3xl lg:max-h-[90vh] overflow-y-auto pb-28 lg:pb-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[var(--bg)] z-10 pt-3 pb-2 px-5 flex items-center justify-between border-b border-[var(--border)]">
          <button onClick={onClose} className="text-[var(--muted)]">
            <Icon name="arrow" size={18} className="rotate-180" />
          </button>
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)]">
            Goal Detail
          </span>
          <button
            onClick={() => openGoalForm(goal.id)}
            className="text-[var(--accent)] text-[12px] font-mono"
          >
            EDIT
          </button>
        </div>

        <div className="px-5 pt-6 pb-4 text-center">
          <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--accent)] font-mono mb-2 flex items-center justify-center gap-2">
            <Icon name="ring" size={11} /> Primary Goal · {dateLabel}
          </div>
          <div
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-[52px] leading-[1] text-[var(--fg)] tracking-tight italic"
          >
            {goal.label}
          </div>
        </div>

        <div className="flex justify-center my-4">
          <Ring
            value={goal.savedAmount}
            max={goal.targetAmount}
            size={200}
            strokeWidth={10}
            label={
              <div className="text-center">
                <div className="text-[9px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-1">
                  saved
                </div>
                <div className="font-mono text-[36px] text-[var(--fg)] leading-none tabular-nums">
                  {Math.round(pct * 100)}
                  <span className="text-[18px] text-[var(--muted)]">%</span>
                </div>
                <div className="font-mono text-[11px] text-[var(--accent)] mt-2">
                  ₱{(goal.savedAmount / 1000).toFixed(0)}K / ₱
                  {(goal.targetAmount / 1000).toFixed(0)}K
                </div>
              </div>
            }
          />
        </div>

        <div className="px-5 mt-4 grid grid-cols-3 gap-2">
          {[
            { l: 'days left', v: days },
            { l: 'per month', v: `${(perMonth / 1000).toFixed(0)}K` },
            { l: 'remaining', v: `${(remaining / 1000).toFixed(0)}K` },
          ].map((s, i) => (
            <div
              key={i}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 text-center"
            >
              <div className="font-mono text-[20px] text-[var(--fg)] leading-none tabular-nums">
                {s.v}
              </div>
              <div className="text-[9px] uppercase tracking-[0.15em] text-[var(--muted)] mt-1.5">
                {s.l}
              </div>
            </div>
          ))}
        </div>

        {breakdown.length > 0 && (
          <div className="px-5 mt-6">
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3 flex items-center justify-between">
              <span>Budget Allocation</span>
              <span className="text-[var(--fg)] font-mono">
                ₱{(goal.targetAmount / 1000).toFixed(0)}K
              </span>
            </div>
            <div className="space-y-2">
              {breakdown.map((b) => {
                const p = (b.amount / goal.targetAmount) * 100;
                return (
                  <div
                    key={b.id}
                    className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3"
                  >
                    <div className="flex items-baseline justify-between mb-2">
                      <span className="text-[13px] text-[var(--fg)]">{b.label}</span>
                      <span className="font-mono text-[13px] text-[var(--fg)] tabular-nums">
                        ₱{b.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1 bg-[var(--surface-hi)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent)]"
                          style={{ width: `${p}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-[var(--muted)] w-9 text-right">
                        {p.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="px-5 mt-6">
          <button
            onClick={() => openAllocateForm(goal.id)}
            className="w-full h-12 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-medium text-[14px] flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            <Icon name="plus" size={14} />
            Allocate to {goal.label} Fund
          </button>
        </div>
      </div>
    </div>
  );
}

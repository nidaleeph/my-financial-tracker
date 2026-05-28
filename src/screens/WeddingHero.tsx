'use client';

import { Bar, Icon, Pill, Ring } from '../components';
import type { Goal } from '@/lib/types';
import { goalCountdown, goalPace } from '@/lib/derived';

interface WeddingHeroProps {
  goal: Goal;
  netCashFlow: number;
  onOpen?: () => void;
}

export function WeddingHero({ goal, netCashFlow, onOpen }: WeddingHeroProps) {
  const { days, months } = goalCountdown(goal.targetDate);
  const { perMonth } = goalPace(goal);
  const pct = goal.targetAmount > 0 ? goal.savedAmount / goal.targetAmount : 0;
  const onPace = netCashFlow >= perMonth;
  const dateLabel = new Date(goal.targetDate)
    .toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase()
    .replace(/,/g, '')
    .replace(/ /g, ' · ');

  return (
    <div
      onClick={onOpen}
      className="relative rounded-3xl overflow-hidden active:scale-[0.99] transition cursor-pointer"
      style={{
        background: 'linear-gradient(135deg, var(--surface) 0%, var(--surface-hi) 100%)',
        border: '1px solid var(--border-hi)',
      }}
    >
      <div
        className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-30 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)',
        }}
      />

      <div className="relative p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-mono mb-1 flex items-center gap-1.5">
              <Icon name="ring" size={11} />
              Primary Goal
            </div>
            <div
              className="text-[34px] leading-[1] text-[var(--fg)] tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {goal.label}
            </div>
            <div className="text-[12px] text-[var(--muted)] font-mono mt-1">{dateLabel}</div>
          </div>
          <Ring
            value={goal.savedAmount}
            max={goal.targetAmount}
            size={84}
            strokeWidth={6}
            label={
              <div className="text-center">
                <div className="font-mono text-[18px] text-[var(--fg)] leading-none">
                  {Math.round(pct * 100)}%
                </div>
                <div className="text-[8px] uppercase tracking-wider text-[var(--muted)] mt-0.5">
                  saved
                </div>
              </div>
            }
          />
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { v: months, l: 'months' },
            { v: Math.floor(days / 7), l: 'weeks' },
            { v: days, l: 'days' },
          ].map((c, i) => (
            <div
              key={i}
              className="bg-[var(--bg)] rounded-xl px-3 py-2.5 border border-[var(--border)]"
            >
              <div className="font-mono text-[24px] text-[var(--fg)] leading-none tabular-nums">
                {c.v}
              </div>
              <div className="text-[9px] uppercase tracking-[0.15em] text-[var(--muted)] mt-1">
                {c.l}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-baseline justify-between mb-2">
          <span className="font-mono text-[13px] text-[var(--fg)]">
            ₱{(goal.savedAmount / 1000).toFixed(0)}K{' '}
            <span className="text-[var(--muted)]">
              / ₱{(goal.targetAmount / 1000).toFixed(0)}K
            </span>
          </span>
          <Pill tone={onPace ? 'accent' : 'warn'} icon={onPace ? 'check' : 'flame'}>
            {onPace ? 'On Pace' : 'Behind'}
          </Pill>
        </div>
        <Bar value={goal.savedAmount} max={goal.targetAmount} height={4} />
        <div className="text-[11px] text-[var(--muted)] mt-2.5 font-mono">
          ₱{perMonth.toLocaleString()}/mo · {months} months to go
        </div>
      </div>
    </div>
  );
}

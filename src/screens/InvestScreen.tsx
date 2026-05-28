'use client';

import { Icon, NumberRoll, ScreenTitle, Tile } from '../components';
import type { Investment } from '@/lib/types';
import { useAppShell } from '@/app/(app)/shell-context';

const BLOCK_COLORS = [
  'var(--accent)',
  'oklch(0.45 0.05 200)',
  'oklch(0.4 0.04 80)',
  'oklch(0.35 0.03 280)',
  'oklch(0.5 0.13 50)',
];

interface InvestScreenProps {
  investments: Investment[];
}

export function InvestScreen({ investments }: InvestScreenProps) {
  const { openInvestmentForm } = useAppShell();

  const totalValue = investments.reduce((s, i) => s + i.currentValue, 0);
  const totalAllocated = investments.reduce((s, i) => s + i.allocation, 0);
  const ytdAvg =
    totalValue > 0
      ? investments.reduce((s, i) => s + i.ytd * i.currentValue, 0) / totalValue
      : 0;

  return (
    <div className="pb-28 lg:pb-10">
      <div className="flex items-end justify-between px-5">
        <ScreenTitle eyebrow={`Portfolio · ${monthLabel()}`} title="Investments" />
        <button
          onClick={() => openInvestmentForm()}
          className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--accent)]"
        >
          <Icon name="plus" size={12} /> Add
        </button>
      </div>

      <div className="px-5">
        <div className="font-mono text-[var(--fg)] text-[44px] leading-none tracking-tight">
          <NumberRoll value={totalValue} prefix="₱" />
        </div>
        <div className="flex items-center gap-3 mt-2 text-[12px] font-mono">
          {totalValue > 0 && (
            <>
              <span
                className={
                  ytdAvg >= 0
                    ? 'text-[var(--accent)] flex items-center gap-1'
                    : 'text-[var(--danger)] flex items-center gap-1'
                }
              >
                <Icon name={ytdAvg >= 0 ? 'arrowUp' : 'arrowDown'} size={11} />
                {ytdAvg >= 0 ? '+' : ''}
                {ytdAvg.toFixed(1)}% YTD
              </span>
              <span className="text-[var(--muted)]">·</span>
            </>
          )}
          <span className="text-[var(--muted)]">
            ₱{totalAllocated.toLocaleString()}/mo contribution
          </span>
        </div>
      </div>

      {investments.length === 0 ? (
        <div className="mx-5 mt-6 p-5 rounded-2xl border border-dashed border-[var(--border-hi)] text-center">
          <div className="text-[13px] text-[var(--fg)] mb-1">No investments yet</div>
          <div className="text-[12px] text-[var(--muted)] font-mono mb-4">
            Add a holding (MP2, ETF, stocks…) when you start a portfolio.
          </div>
          <button
            onClick={() => openInvestmentForm()}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] text-[13px] font-medium"
          >
            <Icon name="plus" size={14} /> Add first holding
          </button>
        </div>
      ) : (
        <>
          <div className="mx-5 mt-5 p-4 bg-[var(--surface)] border border-[var(--border)] rounded-2xl">
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">
              Portfolio Allocation
            </div>
            <div className="flex gap-1 h-20">
              {investments.map((inv, i) => {
                const w = totalValue > 0 ? inv.currentValue / totalValue : 0;
                return (
                  <div
                    key={inv.id}
                    style={{ flex: w || 0.01 }}
                    className="rounded-lg flex flex-col justify-between"
                  >
                    <div
                      className="w-full h-full rounded-lg p-2 flex flex-col justify-between"
                      style={{
                        background: BLOCK_COLORS[i] ?? 'var(--surface-hi)',
                        color: i === 0 ? 'var(--accent-fg)' : 'var(--fg)',
                      }}
                    >
                      <div className="text-[9px] uppercase tracking-wider opacity-80 truncate">
                        {inv.label.split(' ')[0]}
                      </div>
                      <div className="font-mono text-[12px]">{(w * 100).toFixed(0)}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-5 mt-5">
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3 flex items-center justify-between">
              <span>Holdings</span>
              <button onClick={() => openInvestmentForm()} className="text-[var(--accent)]">
                + Add
              </button>
            </div>
            <div className="grid gap-2 lg:grid-cols-2">
              {investments.map((inv) => (
                <Tile key={inv.id} className="p-4" onClick={() => openInvestmentForm(inv.id)}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[13px] text-[var(--fg)]">{inv.label}</div>
                      <div className="text-[10px] text-[var(--muted)] font-mono mt-0.5 uppercase tracking-wider">
                        {inv.type}
                        {inv.allocation > 0 && ` · ₱${inv.allocation.toLocaleString()}/mo`}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-[13px] text-[var(--fg)] tabular-nums">
                        ₱{inv.currentValue.toLocaleString()}
                      </div>
                      <div
                        className={`font-mono text-[10px] mt-0.5 ${
                          inv.ytd > 0 ? 'text-[var(--accent)]' : 'text-[var(--danger)]'
                        }`}
                      >
                        {inv.ytd > 0 ? '+' : ''}
                        {inv.ytd.toFixed(1)}% ytd
                      </div>
                    </div>
                  </div>
                </Tile>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function monthLabel() {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

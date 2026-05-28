'use client';

// Shared per-bank split editor. Used by IncomeForm, ExpenseForm, and GoalForm
// to manage their respective bank routing arrays.

import { Icon } from '@/components/Icon';
import type { BankSplit, LiquidAccount } from '@/lib/types';

interface Row {
  liquidId: string;
  amount: string; // stored as string so the input can hold "" while editing
}

interface Props {
  label: string;
  hint?: string;
  rows: Row[];
  accounts: LiquidAccount[];
  onChange: (rows: Row[]) => void;
  // If true, compare row amount against bank balance and warn if it exceeds.
  // Useful for expenses/contributions ("can this bank fund it?"). Off for income.
  checkFunding?: boolean;
}

export function AllocationRows({
  label,
  hint,
  rows,
  accounts,
  onChange,
  checkFunding = false,
}: Props) {
  const total = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const balanceOf = (id: string) => accounts.find((a) => a.id === id)?.amount ?? 0;

  const update = (idx: number, patch: Partial<Row>) => {
    const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(next);
  };
  const remove = (idx: number) => onChange(rows.filter((_, i) => i !== idx));
  const add = () => {
    const used = new Set(rows.map((r) => r.liquidId));
    const next = accounts.find((a) => !used.has(a.id))?.id ?? accounts[0]?.id ?? '';
    if (!next) return;
    onChange([...rows, { liquidId: next, amount: '' }]);
  };

  return (
    <div className="mb-4">
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
          {label}
        </span>
        <span className="font-mono text-[11px] text-[var(--fg)] tabular-nums">
          Total ₱{total.toLocaleString()}
        </span>
      </div>
      {hint && (
        <div className="text-[11px] text-[var(--muted)] font-mono mb-2">{hint}</div>
      )}
      {accounts.length === 0 ? (
        <div className="text-[12px] text-[var(--muted)] font-mono p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
          No liquid accounts yet. Add one from Home first.
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {rows.map((r, i) => {
              const balance = balanceOf(r.liquidId);
              const amt = Number(r.amount) || 0;
              const underfunded = checkFunding && amt > balance;
              return (
                <div key={i}>
                  <div className="flex gap-2 items-center">
                    <select
                      value={r.liquidId}
                      onChange={(e) => update(i, { liquidId: e.target.value })}
                      className="flex-1 min-w-0 h-10 px-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[13px] text-[var(--fg)] outline-none focus:border-[var(--accent)]"
                    >
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.label} — ₱{a.amount.toLocaleString()}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="1"
                      inputMode="numeric"
                      placeholder="0"
                      value={r.amount}
                      onChange={(e) => update(i, { amount: e.target.value })}
                      className={`w-28 h-10 px-2 rounded-lg bg-[var(--surface)] border text-[13px] text-[var(--fg)] outline-none focus:border-[var(--accent)] text-right font-mono tabular-nums ${
                        underfunded ? 'border-[var(--danger-border)]' : 'border-[var(--border)]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => remove(i)}
                      className="w-10 h-10 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--danger)] hover:border-[var(--danger-border)] transition flex items-center justify-center"
                      aria-label="Remove"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="mt-1 pl-1 text-[10px] font-mono tabular-nums flex justify-between">
                    <span className="text-[var(--muted)]">
                      In bank: ₱{balance.toLocaleString()}
                    </span>
                    {checkFunding && amt > 0 && (
                      <span
                        className={
                          underfunded ? 'text-[var(--danger)]' : 'text-[var(--accent)]'
                        }
                      >
                        {underfunded
                          ? `Short ₱${(amt - balance).toLocaleString()}`
                          : `OK · ₱${(balance - amt).toLocaleString()} left after`}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={add}
            disabled={rows.length >= accounts.length}
            className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--accent)] disabled:opacity-30"
          >
            <Icon name="plus" size={12} /> Add bank
          </button>
        </>
      )}
    </div>
  );
}

// Helper: turn API splits into Row[] for the editor
export function splitsToRows(splits: BankSplit[]): Row[] {
  return splits.map((s) => ({ liquidId: s.liquidId, amount: String(s.amount) }));
}

// Helper: turn Row[] back into API payload (drops empty rows)
export function rowsToPayload(rows: Row[]) {
  return rows
    .map((r) => ({ liquidId: r.liquidId, amount: Number(r.amount) || 0 }))
    .filter((r) => r.liquidId && r.amount > 0);
}

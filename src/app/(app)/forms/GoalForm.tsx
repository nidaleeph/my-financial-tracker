'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { DangerButton, Field, Modal, Select, SubmitButton, useMutation } from '../forms';
import { AllocationRows, rowsToPayload, splitsToRows } from './AllocationRows';
import type { Goal, GoalBreakdownItem, LiquidAccount } from '@/lib/types';

interface Props {
  open: boolean;
  goalId?: string;
  onClose: () => void;
}

const PRIORITIES = ['primary', 'high', 'medium', 'future'];
const ICONS = ['target', 'ring', 'flame', 'trend', 'home', 'gift', 'sparkle'];
const KINDS: { value: string; label: string }[] = [
  { value: 'spending',   label: 'spending — already paid (not in net worth)' },
  { value: 'saving',     label: 'saving — set aside (in net worth)' },
  { value: 'investment', label: 'investment — for investing (in net worth)' },
];

interface BreakdownRow {
  label: string;
  amount: string;
}

export function GoalFormModal({ open, goalId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [accounts, setAccounts] = useState<LiquidAccount[]>([]);
  const [contribs, setContribs] = useState<{ liquidId: string; amount: string }[]>([]);
  const [breakdown, setBreakdown] = useState<BreakdownRow[]>([]);
  const { call, pending, error } = useMutation();

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const accountsP = fetch('/api/liquid')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: LiquidAccount[]) => setAccounts(data));
    const goalP = goalId
      ? fetch(`/api/goals/${goalId}?breakdown=1`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            const g: Goal | null = data?.goal ?? null;
            const items: GoalBreakdownItem[] = data?.breakdown ?? [];
            setGoal(g);
            setContribs(g ? splitsToRows(g.contributions) : []);
            setBreakdown(items.map((b) => ({ label: b.label, amount: String(b.amount) })));
          })
      : Promise.resolve().then(() => {
          setGoal(null);
          setContribs([]);
          setBreakdown([]);
        });
    Promise.all([accountsP, goalP]).finally(() => setLoading(false));
  }, [open, goalId]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      label: String(fd.get('label')),
      kind: String(fd.get('kind')),
      targetDate: String(fd.get('targetDate')),
      targetAmount: Number(fd.get('targetAmount')),
      savedAmount: Number(fd.get('savedAmount')),
      priority: String(fd.get('priority')),
      icon: String(fd.get('icon')),
      contributions: rowsToPayload(contribs),
      // Send breakdown only when editing an existing goal (POST creates without breakdown)
      ...(goalId
        ? {
            breakdown: breakdown
              .map((b, i) => ({
                label: b.label.trim(),
                amount: Number(b.amount) || 0,
                sortOrder: i,
              }))
              .filter((b) => b.label),
          }
        : {}),
    };
    await call(
      goalId ? `/api/goals/${goalId}` : '/api/goals',
      { method: goalId ? 'PATCH' : 'POST', body: JSON.stringify(body) },
      onClose,
    );
  };

  const remove = async () => {
    if (!goalId) return;
    if (!confirm('Delete this goal and its breakdown?')) return;
    await call(`/api/goals/${goalId}`, { method: 'DELETE' }, onClose);
  };

  const monthlyTotal = contribs.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const breakdownTotal = breakdown.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  const targetAmount = Number(goal?.targetAmount ?? 0);

  return (
    <Modal open={open} onClose={onClose} eyebrow="Goal" title={goalId ? 'Edit goal' : 'New goal'}>
      {loading ? (
        <div className="text-[12px] text-[var(--muted)] font-mono">Loading…</div>
      ) : (
        <form onSubmit={submit}>
          <Field label="Label" name="label" defaultValue={goal?.label} placeholder="Wedding" />
          <Select
            label="Kind · changes net worth math"
            name="kind"
            defaultValue={goal?.kind ?? 'saving'}
            options={KINDS}
          />
          <Field
            label="Target date"
            name="targetDate"
            type="date"
            defaultValue={goal?.targetDate ?? ''}
          />
          <Field
            label="Target amount (₱)"
            name="targetAmount"
            type="number"
            step="1"
            defaultValue={goal?.targetAmount ?? ''}
            placeholder="600000"
          />
          <Field
            label="Saved amount (₱) — already committed today"
            name="savedAmount"
            type="number"
            step="1"
            defaultValue={goal?.savedAmount ?? 0}
            placeholder="0"
            required={false}
          />
          <AllocationRows
            label="Monthly contribution · from these banks each month"
            hint={`Forecast moves this much from each bank into the goal each month. ${
              monthlyTotal > 0 ? `Currently ₱${monthlyTotal.toLocaleString()}/mo total.` : ''
            }`}
            rows={contribs}
            accounts={accounts}
            onChange={setContribs}
            checkFunding
          />

          {goalId && (
            <BreakdownEditor
              rows={breakdown}
              targetAmount={targetAmount}
              total={breakdownTotal}
              onChange={setBreakdown}
            />
          )}

          <Select
            label="Priority"
            name="priority"
            defaultValue={goal?.priority ?? 'medium'}
            options={PRIORITIES.map((p) => ({ value: p, label: p }))}
          />
          <Select
            label="Icon"
            name="icon"
            defaultValue={goal?.icon ?? 'target'}
            options={ICONS.map((p) => ({ value: p, label: p }))}
          />
          {error && <div className="text-[12px] text-[var(--danger)] font-mono mb-2">{error}</div>}
          <SubmitButton pending={pending} label={goalId ? 'Save changes' : 'Create goal'} />
          {goalId && <DangerButton pending={pending} onClick={remove} />}
        </form>
      )}
    </Modal>
  );
}

function BreakdownEditor({
  rows,
  targetAmount,
  total,
  onChange,
}: {
  rows: BreakdownRow[];
  targetAmount: number;
  total: number;
  onChange: (r: BreakdownRow[]) => void;
}) {
  const update = (i: number, patch: Partial<BreakdownRow>) =>
    onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const remove = (i: number) => onChange(rows.filter((_, idx) => idx !== i));
  const add = () => onChange([...rows, { label: '', amount: '' }]);

  const diff = targetAmount - total;
  const status =
    Math.abs(diff) < 1
      ? { color: 'var(--accent)', text: 'matches target' }
      : diff > 0
        ? { color: 'var(--warn)', text: `₱${diff.toLocaleString()} unallocated` }
        : { color: 'var(--danger)', text: `over by ₱${Math.abs(diff).toLocaleString()}` };

  return (
    <div className="mb-4">
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
          Budget breakdown · itemized
        </span>
        <span className="font-mono text-[11px] tabular-nums" style={{ color: status.color }}>
          ₱{total.toLocaleString()} / ₱{targetAmount.toLocaleString()} · {status.text}
        </span>
      </div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input
              type="text"
              placeholder="Wedding ring"
              value={r.label}
              onChange={(e) => update(i, { label: e.target.value })}
              className="flex-1 min-w-0 h-10 px-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[13px] text-[var(--fg)] outline-none focus:border-[var(--accent)]"
            />
            <input
              type="number"
              step="1"
              inputMode="numeric"
              placeholder="0"
              value={r.amount}
              onChange={(e) => update(i, { amount: e.target.value })}
              className="w-28 h-10 px-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[13px] text-[var(--fg)] outline-none focus:border-[var(--accent)] text-right font-mono tabular-nums"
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
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[var(--accent)]"
      >
        <Icon name="plus" size={12} /> Add item
      </button>
    </div>
  );
}

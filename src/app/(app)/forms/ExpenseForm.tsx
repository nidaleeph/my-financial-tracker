'use client';

import { useEffect, useState } from 'react';
import { DangerButton, Field, Modal, Select, SubmitButton, useMutation } from '../forms';
import { AllocationRows, rowsToPayload, splitsToRows } from './AllocationRows';
import type { Expense, LiquidAccount } from '@/lib/types';

interface Props {
  open: boolean;
  expenseId?: string;
  onClose: () => void;
}

const CATEGORIES = ['vehicle', 'giving', 'family', 'devices', 'lifestyle', 'wellness', 'other'];
const ICONS = ['car', 'heart', 'home', 'phone', 'laptop', 'key', 'dumbbell', 'hand', 'bolt', 'road', 'tv', 'sparkle', 'dot'];
const CADENCES: { value: string; label: string }[] = [
  { value: 'monthly', label: 'monthly · every month' },
  { value: 'annual',  label: 'annual · once a year (on anchor month)' },
  { value: 'one-off', label: 'one-off · only in anchor month' },
];

export function ExpenseFormModal({ open, expenseId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [expense, setExpense] = useState<Expense | null>(null);
  const [accounts, setAccounts] = useState<LiquidAccount[]>([]);
  const [splits, setSplits] = useState<{ liquidId: string; amount: string }[]>([]);
  const { call, pending, error } = useMutation();

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const accountsP = fetch('/api/liquid')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: LiquidAccount[]) => setAccounts(data));
    const expenseP = expenseId
      ? fetch(`/api/expenses/${expenseId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: Expense | null) => {
            setExpense(data);
            setSplits(data ? splitsToRows(data.splits) : []);
          })
      : Promise.resolve().then(() => {
          setExpense(null);
          setSplits([]);
        });
    Promise.all([accountsP, expenseP]).finally(() => setLoading(false));
  }, [open, expenseId]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payloadSplits = rowsToPayload(splits);
    const computedTotal = payloadSplits.reduce((s, p) => s + p.amount, 0);
    const body = {
      label: String(fd.get('label')),
      amount: payloadSplits.length > 0 ? computedTotal : Number(fd.get('amount')) || 0,
      cadence: String(fd.get('cadence')),
      dayOfMonth: Number(fd.get('dayOfMonth')) || 31,
      startDate: fd.get('startDate') ? String(fd.get('startDate')) : null,
      endDate: fd.get('endDate') ? String(fd.get('endDate')) : null,
      category: String(fd.get('category')),
      icon: String(fd.get('icon')),
      estimated: fd.get('estimated') === 'on',
      splits: payloadSplits,
    };
    await call(
      expenseId ? `/api/expenses/${expenseId}` : '/api/expenses',
      { method: expenseId ? 'PATCH' : 'POST', body: JSON.stringify(body) },
      onClose,
    );
  };

  const remove = async () => {
    if (!expenseId) return;
    if (!confirm('Delete this expense?')) return;
    await call(`/api/expenses/${expenseId}`, { method: 'DELETE' }, onClose);
  };

  return (
    <Modal open={open} onClose={onClose} eyebrow="Expense" title={expenseId ? 'Edit expense' : 'New expense'}>
      {loading ? (
        <div className="text-[12px] text-[var(--muted)] font-mono">Loading…</div>
      ) : (
        <form onSubmit={submit}>
          <Field label="Label" name="label" defaultValue={expense?.label} placeholder="iPhone 17 Pro Max" />
          {splits.length === 0 && (
            <Field
              label="Amount (₱/mo) — fallback if no banks set"
              name="amount"
              type="number"
              step="1"
              defaultValue={expense?.amount ?? ''}
              placeholder="4500"
              required={false}
            />
          )}
          <AllocationRows
            label="Paid from · banks debited each occurrence"
            hint="Which bank(s) pay this expense? Adds together as the effective per-occurrence amount."
            rows={splits}
            accounts={accounts}
            onChange={setSplits}
            checkFunding
          />
          <Select
            label="Cadence · how often it recurs"
            name="cadence"
            defaultValue={expense?.cadence ?? 'monthly'}
            options={CADENCES}
          />
          <Field
            label="Day of month (1–31) · when it hits each cycle"
            name="dayOfMonth"
            type="number"
            step="1"
            defaultValue={expense?.dayOfMonth ?? 31}
            placeholder="15"
            required={false}
          />
          <Field
            label="Anchor date (for annual / one-off)"
            name="startDate"
            type="date"
            defaultValue={expense?.startDate ?? ''}
            required={false}
          />
          <Field
            label="End date (optional)"
            name="endDate"
            type="date"
            defaultValue={expense?.endDate ?? ''}
            required={false}
          />
          <Select
            label="Category"
            name="category"
            defaultValue={expense?.category ?? 'other'}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Icon"
            name="icon"
            defaultValue={expense?.icon ?? 'dot'}
            options={ICONS.map((c) => ({ value: c, label: c }))}
          />
          <label className="flex items-center gap-2 mb-3 text-[12px] text-[var(--muted)] font-mono">
            <input type="checkbox" name="estimated" defaultChecked={expense?.estimated ?? false} />
            Estimated amount
          </label>
          {error && <div className="text-[12px] text-[var(--danger)] font-mono mb-2">{error}</div>}
          <SubmitButton pending={pending} label={expenseId ? 'Save changes' : 'Create expense'} />
          {expenseId && <DangerButton pending={pending} onClick={remove} />}
        </form>
      )}
    </Modal>
  );
}

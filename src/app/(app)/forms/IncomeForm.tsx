'use client';

import { useEffect, useState } from 'react';
import { DangerButton, Field, Modal, Select, SubmitButton, useMutation } from '../forms';
import { AllocationRows, rowsToPayload, splitsToRows } from './AllocationRows';
import type { IncomeSource, LiquidAccount } from '@/lib/types';

interface Props {
  open: boolean;
  incomeId?: string;
  onClose: () => void;
}

const CADENCES = ['monthly', 'weekly', 'annual', 'one-off'];

export function IncomeFormModal({ open, incomeId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [income, setIncome] = useState<IncomeSource | null>(null);
  const [accounts, setAccounts] = useState<LiquidAccount[]>([]);
  const [splits, setSplits] = useState<{ liquidId: string; amount: string }[]>([]);
  const { call, pending, error } = useMutation();

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const accountsP = fetch('/api/liquid')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: LiquidAccount[]) => setAccounts(data));
    const incomeP = incomeId
      ? fetch(`/api/income/${incomeId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data: IncomeSource | null) => {
            setIncome(data);
            setSplits(data ? splitsToRows(data.splits) : []);
          })
      : Promise.resolve().then(() => {
          setIncome(null);
          setSplits([]);
        });
    Promise.all([accountsP, incomeP]).finally(() => setLoading(false));
  }, [open, incomeId]);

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
      category: String(fd.get('category')),
      startDate: fd.get('startDate') ? String(fd.get('startDate')) : null,
      endDate: fd.get('endDate') ? String(fd.get('endDate')) : null,
      note: String(fd.get('note') ?? '').trim() || null,
      splits: payloadSplits,
    };
    await call(
      incomeId ? `/api/income/${incomeId}` : '/api/income',
      { method: incomeId ? 'PATCH' : 'POST', body: JSON.stringify(body) },
      onClose,
    );
  };

  const remove = async () => {
    if (!incomeId) return;
    if (!confirm('Delete this income source?')) return;
    await call(`/api/income/${incomeId}`, { method: 'DELETE' }, onClose);
  };

  return (
    <Modal open={open} onClose={onClose} eyebrow="Income" title={incomeId ? 'Edit income' : 'New income'}>
      {loading ? (
        <div className="text-[12px] text-[var(--muted)] font-mono">Loading…</div>
      ) : (
        <form onSubmit={submit}>
          <Field label="Label" name="label" defaultValue={income?.label} placeholder="Net Salary" />
          {splits.length === 0 && (
            <Field
              label="Amount (₱/mo) — fallback if no banks set"
              name="amount"
              type="number"
              step="1"
              defaultValue={income?.amount ?? ''}
              placeholder="290000"
              required={false}
            />
          )}
          <AllocationRows
            label="Per bank · adds together as total income"
            hint="Define how this income splits across banks at month-end. The sum becomes the effective total."
            rows={splits}
            accounts={accounts}
            onChange={setSplits}
          />
          <Select
            label="Cadence"
            name="cadence"
            defaultValue={income?.cadence ?? 'monthly'}
            options={CADENCES.map((c) => ({ value: c, label: c }))}
          />
          <Field
            label="Day of month (1–31) · when it lands"
            name="dayOfMonth"
            type="number"
            step="1"
            defaultValue={income?.dayOfMonth ?? 31}
            placeholder="31 = last day"
            required={false}
          />
          <Field
            label="Category"
            name="category"
            defaultValue={income?.category ?? 'employment'}
            placeholder="employment"
          />
          <Field
            label="Start date (optional)"
            name="startDate"
            type="date"
            defaultValue={income?.startDate ?? ''}
            required={false}
          />
          <Field
            label="End date (optional)"
            name="endDate"
            type="date"
            defaultValue={income?.endDate ?? ''}
            required={false}
          />
          <Field
            label="Note (optional)"
            name="note"
            defaultValue={income?.note ?? ''}
            placeholder="Monthly net (post-tax)"
            required={false}
          />
          {error && <div className="text-[12px] text-[var(--danger)] font-mono mb-2">{error}</div>}
          <SubmitButton pending={pending} label={incomeId ? 'Save changes' : 'Create income'} />
          {incomeId && <DangerButton pending={pending} onClick={remove} />}
        </form>
      )}
    </Modal>
  );
}

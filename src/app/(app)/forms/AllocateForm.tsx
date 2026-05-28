'use client';

import { useEffect, useState } from 'react';
import { Field, Modal, Select, SubmitButton, useMutation } from '../forms';
import type { LiquidAccount } from '@/lib/types';

interface Props {
  open: boolean;
  goalId: string | null;
  onClose: () => void;
}

export function AllocateFormModal({ open, goalId, onClose }: Props) {
  const { call, pending, error } = useMutation();
  const [accounts, setAccounts] = useState<LiquidAccount[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch('/api/liquid')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setAccounts(data))
      .finally(() => setLoading(false));
  }, [open]);

  if (!goalId) return null;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const amount = Number(fd.get('amount'));
    const fromLiquidId = String(fd.get('fromLiquidId'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    if (!fromLiquidId) return;
    await call(
      `/api/goals/${goalId}/allocate`,
      { method: 'POST', body: JSON.stringify({ amount, fromLiquidId }) },
      onClose,
    );
  };

  return (
    <Modal open={open} onClose={onClose} eyebrow="Allocate" title="Move money to fund">
      {loading ? (
        <div className="text-[12px] text-[var(--muted)] font-mono">Loading accounts…</div>
      ) : accounts.length === 0 ? (
        <div className="text-[12px] text-[var(--muted)] font-mono">
          No liquid accounts yet — add one from Home first.
        </div>
      ) : (
        <form onSubmit={submit}>
          <Select
            label="From account"
            name="fromLiquidId"
            defaultValue={accounts[0]?.id}
            options={accounts.map((a) => ({
              value: a.id,
              label: `${a.label} — ₱${a.amount.toLocaleString()}`,
            }))}
          />
          <Field
            label="Amount (₱)"
            name="amount"
            type="number"
            step="1"
            placeholder="10000"
          />
          <div className="text-[11px] text-[var(--muted)] font-mono mb-3">
            This moves money out of your liquid account into the goal&apos;s saved amount.
            Net worth stays the same — only the bucket changes.
          </div>
          {error && (
            <div className="text-[12px] text-[var(--danger)] font-mono mb-2">{error}</div>
          )}
          <SubmitButton pending={pending} label="Allocate" />
        </form>
      )}
    </Modal>
  );
}

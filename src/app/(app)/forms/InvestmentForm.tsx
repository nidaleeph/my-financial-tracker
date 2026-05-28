'use client';

import { useEffect, useState } from 'react';
import { DangerButton, Field, Modal, Select, SubmitButton, useMutation } from '../forms';
import type { Investment } from '@/lib/types';

interface Props {
  open: boolean;
  investmentId?: string;
  onClose: () => void;
}

const TYPES = ['fixed', 'equity', 'speculative'];

export function InvestmentFormModal({ open, investmentId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [investment, setInvestment] = useState<Investment | null>(null);
  const { call, pending, error } = useMutation();

  useEffect(() => {
    if (!open || !investmentId) {
      setInvestment(null);
      return;
    }
    setLoading(true);
    fetch(`/api/investments/${investmentId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setInvestment(data))
      .finally(() => setLoading(false));
  }, [open, investmentId]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      label: String(fd.get('label')),
      currentValue: Number(fd.get('currentValue')),
      allocation: Number(fd.get('allocation')),
      ytd: Number(fd.get('ytd')),
      type: String(fd.get('type')),
    };
    await call(
      investmentId ? `/api/investments/${investmentId}` : '/api/investments',
      { method: investmentId ? 'PATCH' : 'POST', body: JSON.stringify(body) },
      onClose,
    );
  };

  const remove = async () => {
    if (!investmentId) return;
    if (!confirm('Delete this holding?')) return;
    await call(`/api/investments/${investmentId}`, { method: 'DELETE' }, onClose);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Investment"
      title={investmentId ? 'Edit holding' : 'New holding'}
    >
      {loading ? (
        <div className="text-[12px] text-[var(--muted)] font-mono">Loading…</div>
      ) : (
        <form onSubmit={submit}>
          <Field label="Label" name="label" defaultValue={investment?.label} placeholder="S&P 500 Index ETF" />
          <Field
            label="Current value (₱)"
            name="currentValue"
            type="number"
            step="1"
            defaultValue={investment?.currentValue ?? ''}
            placeholder="50000"
          />
          <Field
            label="Monthly contribution (₱/mo)"
            name="allocation"
            type="number"
            step="1"
            defaultValue={investment?.allocation ?? ''}
            placeholder="5000"
            required={false}
          />
          <Field
            label="YTD return (%)"
            name="ytd"
            type="number"
            step="0.1"
            defaultValue={investment?.ytd ?? 0}
            placeholder="8.4"
            required={false}
          />
          <Select
            label="Type"
            name="type"
            defaultValue={investment?.type ?? 'equity'}
            options={TYPES.map((t) => ({ value: t, label: t }))}
          />
          {error && <div className="text-[12px] text-[var(--danger)] font-mono mb-2">{error}</div>}
          <SubmitButton pending={pending} label={investmentId ? 'Save changes' : 'Add holding'} />
          {investmentId && <DangerButton pending={pending} onClick={remove} />}
        </form>
      )}
    </Modal>
  );
}

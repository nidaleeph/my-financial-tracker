'use client';

import { useEffect, useState } from 'react';
import { DangerButton, Field, Modal, Select, SubmitButton, useMutation } from '../forms';
import type { LiquidAccount } from '@/lib/types';

interface Props {
  open: boolean;
  liquidId?: string;
  onClose: () => void;
}

const TYPES = ['bank', 'wallet', 'cash'];
const ICONS = ['wallet', 'phone', 'hand', 'key', 'dot'];

export function LiquidFormModal({ open, liquidId, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState<LiquidAccount | null>(null);
  const { call, pending, error } = useMutation();

  useEffect(() => {
    if (!open || !liquidId) {
      setAccount(null);
      return;
    }
    setLoading(true);
    fetch(`/api/liquid/${liquidId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setAccount(data))
      .finally(() => setLoading(false));
  }, [open, liquidId]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      label: String(fd.get('label')),
      amount: Number(fd.get('amount')),
      type: String(fd.get('type')),
      icon: String(fd.get('icon')),
    };
    await call(
      liquidId ? `/api/liquid/${liquidId}` : '/api/liquid',
      { method: liquidId ? 'PATCH' : 'POST', body: JSON.stringify(body) },
      onClose,
    );
  };

  const remove = async () => {
    if (!liquidId) return;
    if (!confirm('Delete this account?')) return;
    await call(`/api/liquid/${liquidId}`, { method: 'DELETE' }, onClose);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Liquid cash"
      title={liquidId ? 'Edit account' : 'New account'}
    >
      {loading ? (
        <div className="text-[12px] text-[var(--muted)] font-mono">Loading…</div>
      ) : (
        <form onSubmit={submit}>
          <Field label="Label" name="label" defaultValue={account?.label} placeholder="BPI Checking" />
          <Field
            label="Current balance (₱)"
            name="amount"
            type="number"
            step="1"
            defaultValue={account?.amount ?? ''}
            placeholder="120000"
          />
          <Select
            label="Type"
            name="type"
            defaultValue={account?.type ?? 'bank'}
            options={TYPES.map((t) => ({ value: t, label: t }))}
          />
          <Select
            label="Icon"
            name="icon"
            defaultValue={account?.icon ?? 'wallet'}
            options={ICONS.map((t) => ({ value: t, label: t }))}
          />
          {error && <div className="text-[12px] text-[var(--danger)] font-mono mb-2">{error}</div>}
          <SubmitButton pending={pending} label={liquidId ? 'Save changes' : 'Add account'} />
          {liquidId && <DangerButton pending={pending} onClick={remove} />}
        </form>
      )}
    </Modal>
  );
}

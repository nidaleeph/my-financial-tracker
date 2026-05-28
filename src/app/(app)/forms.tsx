'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

// ─── Modal shell ─────────────────────────────────────────────────────────────
export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm flex items-end lg:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-[var(--bg)] border border-[var(--border)] w-full lg:max-w-md lg:rounded-3xl rounded-t-3xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-5 pb-3 sticky top-0 bg-[var(--bg)] border-b border-[var(--border)] flex items-center justify-between">
          <div>
            {eyebrow && (
              <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-0.5">
                {eyebrow}
              </div>
            )}
            <h2 className="text-[18px] font-medium text-[var(--fg)] tracking-tight">{title}</h2>
          </div>
          <button onClick={onClose} className="text-[var(--muted)] text-[12px] font-mono">
            CLOSE
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ─── Field ───────────────────────────────────────────────────────────────────
export function Field({
  label,
  name,
  type = 'text',
  defaultValue,
  placeholder,
  required = true,
  step,
  children,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  required?: boolean;
  step?: string;
  children?: ReactNode;
}) {
  return (
    <label className="block mb-3">
      <span className="text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
        {label}
      </span>
      {children ?? (
        <input
          name={name}
          type={type}
          defaultValue={defaultValue ?? ''}
          placeholder={placeholder}
          step={step}
          required={required}
          className="mt-1.5 w-full h-11 px-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[14px] text-[var(--fg)] outline-none focus:border-[var(--accent)]"
        />
      )}
    </label>
  );
}

export function Select({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block mb-3">
      <span className="text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono">
        {label}
      </span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="mt-1.5 w-full h-11 px-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[14px] text-[var(--fg)] outline-none focus:border-[var(--accent)]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// ─── Generic mutation hook ───────────────────────────────────────────────────
export function useMutation() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const call = async (
    url: string,
    init: RequestInit,
    onSuccess?: () => void,
  ): Promise<boolean> => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(url, {
        ...init,
        headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }));
        setError(body.error ?? `Request failed (${res.status})`);
        return false;
      }
      router.refresh();
      onSuccess?.();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
      return false;
    } finally {
      setPending(false);
    }
  };

  return { call, pending, error };
}

export function SubmitButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-medium text-[14px] disabled:opacity-50"
    >
      {pending ? 'Saving…' : label}
    </button>
  );
}

export function DangerButton({
  pending,
  onClick,
  label = 'Delete',
}: {
  pending: boolean;
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="w-full mt-2 h-11 rounded-xl bg-transparent border border-[var(--danger-border)] text-[var(--danger)] font-medium text-[14px] disabled:opacity-50"
    >
      {label}
    </button>
  );
}

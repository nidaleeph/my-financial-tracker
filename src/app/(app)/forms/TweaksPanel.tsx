'use client';

import { useEffect, useState } from 'react';
import { Modal } from '../forms';

type Theme = 'dark' | 'light';
type Accent = 'lime' | 'cyan' | 'magenta' | 'amber';
type Density = 'compact' | 'regular' | 'comfy';

interface Tweaks {
  theme: Theme;
  accent: Accent;
  density: Density;
}

const DEFAULTS: Tweaks = { theme: 'dark', accent: 'lime', density: 'regular' };
const STORAGE_KEY = 'mc.tweaks';

function load(): Tweaks {
  if (typeof window === 'undefined') return DEFAULTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

function apply(t: Tweaks) {
  const root = document.documentElement;
  root.setAttribute('data-theme', t.theme);
  root.setAttribute('data-accent', t.accent);
  root.setAttribute('data-density', t.density);
}

// Apply persisted tweaks once on app load.
export function ApplyTweaks() {
  useEffect(() => {
    apply(load());
  }, []);
  return null;
}

export function TweaksPanelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [t, setT] = useState<Tweaks>(DEFAULTS);

  useEffect(() => {
    if (open) setT(load());
  }, [open]);

  const update = (patch: Partial<Tweaks>) => {
    const next = { ...t, ...patch };
    setT(next);
    apply(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  return (
    <Modal open={open} onClose={onClose} eyebrow="Design system" title="Tweaks">
      <Section label="Theme">
        <RadioRow
          value={t.theme}
          options={['dark', 'light']}
          onChange={(v) => update({ theme: v as Theme })}
        />
      </Section>
      <Section label="Accent">
        <ColorRow
          value={t.accent}
          options={[
            { value: 'lime', color: 'oklch(0.92 0.18 130)' },
            { value: 'cyan', color: 'oklch(0.85 0.16 210)' },
            { value: 'magenta', color: 'oklch(0.78 0.22 340)' },
            { value: 'amber', color: 'oklch(0.85 0.17 80)' },
          ]}
          onChange={(v) => update({ accent: v as Accent })}
        />
      </Section>
      <Section label="Density">
        <RadioRow
          value={t.density}
          options={['compact', 'regular', 'comfy']}
          onChange={(v) => update({ density: v as Density })}
        />
      </Section>
      <div className="text-[11px] text-[var(--muted)] font-mono mt-2">
        Saved automatically to this browser.
      </div>
    </Modal>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <div className="text-[11px] uppercase tracking-wider text-[var(--muted)] font-mono mb-2">
        {label}
      </div>
      {children}
    </div>
  );
}

function RadioRow({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`flex-1 h-10 rounded-xl text-[12px] uppercase tracking-wider transition ${
            value === o
              ? 'bg-[var(--accent-bg)] text-[var(--accent)] border border-[var(--accent-border)]'
              : 'bg-[var(--surface)] text-[var(--muted)] border border-[var(--border)]'
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function ColorRow({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { value: string; color: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex gap-3">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          aria-label={o.value}
          className={`w-10 h-10 rounded-xl border-2 transition ${
            value === o.value ? 'border-[var(--fg)]' : 'border-transparent'
          }`}
          style={{ background: o.color }}
        />
      ))}
    </div>
  );
}

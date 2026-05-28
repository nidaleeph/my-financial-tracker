'use client';

import { signOut } from 'next-auth/react';
import { Icon, ScreenTitle, Tile } from '../components';
import type { IconName } from '../components';
import type { NetWorth, Profile } from '@/lib/types';
import { useAppShell } from '@/app/(app)/shell-context';

interface YouScreenProps {
  profile: Profile;
  netWorth: NetWorth;
  savingsRate: number;
}

export function YouScreen({ profile, netWorth, savingsRate }: YouScreenProps) {
  const { openTweaks } = useAppShell();
  const initial = profile.name.trim().charAt(0).toUpperCase() || '·';

  const rows: { icon: IconName; label: string; detail: string; action?: () => void }[] = [
    { icon: 'settings', label: 'Tweaks', detail: 'Theme, density, font', action: openTweaks },
    { icon: 'calendar', label: 'Pay Period', detail: 'Monthly · last day' },
    {
      icon: 'wallet',
      label: 'Currency',
      detail: `${profile.currencyCode} · ${profile.currencySymbol}`,
    },
    { icon: 'bell', label: 'Notifications', detail: 'On' },
    { icon: 'download', label: 'Export Data', detail: 'CSV · PDF' },
  ];

  return (
    <div className="pb-28 lg:pb-10">
      <ScreenTitle eyebrow="Personal" title="You" />

      <div className="mx-5 p-5 bg-[var(--surface)] border border-[var(--border)] rounded-2xl flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--accent)] to-[oklch(0.5_0.15_200)] flex items-center justify-center text-[var(--accent-fg)] font-mono text-lg">
          {initial}
        </div>
        <div className="flex-1">
          <div className="text-[15px] text-[var(--fg)]">{profile.name}</div>
          <div className="text-[11px] text-[var(--muted)] font-mono mt-0.5">{profile.email}</div>
          <div className="text-[11px] text-[var(--muted)] font-mono mt-0.5">
            ₱{netWorth.total.toLocaleString()} net worth
          </div>
        </div>
        <button className="text-[var(--muted)]">
          <Icon name="settings" size={16} />
        </button>
      </div>

      {/* Net worth breakdown */}
      <div className="px-5 mt-5">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">
          Net Worth Breakdown
        </div>
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5">
          <div className="font-mono text-[var(--fg)] text-[34px] leading-none tracking-tight mb-4">
            ₱{netWorth.total.toLocaleString()}
          </div>
          <NetWorthRow label="Liquid"      amount={netWorth.liquid}      total={netWorth.total} color="var(--accent)" />
          <NetWorthRow label="Goals"       amount={netWorth.goals}       total={netWorth.total} color="oklch(0.72 0.12 50)" />
          <NetWorthRow label="Investments" amount={netWorth.investments} total={netWorth.total} color="oklch(0.7 0.1 200)" />
        </div>
      </div>

      <div className="px-5 mt-5">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">
          This Month
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Tile className="p-4">
            <div className="font-mono text-[20px] text-[var(--fg)]">
              ₱{(netWorth.liquid / 1000).toFixed(0)}K
            </div>
            <div className="text-[10px] text-[var(--muted)] mt-1 uppercase tracking-wider">
              Available now
            </div>
          </Tile>
          <Tile className="p-4">
            <div className="font-mono text-[20px] text-[var(--accent)]">
              {Math.round(savingsRate * 100)}%
            </div>
            <div className="text-[10px] text-[var(--muted)] mt-1 uppercase tracking-wider">
              Save Rate
            </div>
          </Tile>
        </div>
      </div>

      <div className="px-5 mt-6">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-3">
          Preferences
        </div>
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl divide-y divide-[var(--border)]">
          {rows.map((row, i) => (
            <button
              key={i}
              onClick={row.action}
              className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-[var(--surface-hi)] transition text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-[var(--surface-hi)] flex items-center justify-center text-[var(--fg)] flex-shrink-0">
                <Icon name={row.icon} size={14} />
              </div>
              <div className="flex-1">
                <div className="text-[13px] text-[var(--fg)]">{row.label}</div>
                <div className="text-[10px] text-[var(--muted)] font-mono">{row.detail}</div>
              </div>
              <Icon name="arrow" size={14} className="text-[var(--muted)]" />
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 mt-6">
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full h-12 rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-[var(--fg)] text-[13px] font-medium active:scale-[0.99] transition"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

function NetWorthRow({
  label,
  amount,
  total,
  color,
}: {
  label: string;
  amount: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? (amount / total) * 100 : 0;
  return (
    <div className="mb-3 last:mb-0">
      <div className="flex items-baseline justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: color }} />
          <span className="text-[12px] text-[var(--fg)]">{label}</span>
        </div>
        <span className="font-mono text-[12px] text-[var(--fg)] tabular-nums">
          ₱{amount.toLocaleString()}{' '}
          <span className="text-[var(--muted)]">· {pct.toFixed(0)}%</span>
        </span>
      </div>
      <div className="h-1 rounded-full bg-[var(--surface-hi)] overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

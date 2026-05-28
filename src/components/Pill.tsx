import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export type PillTone = 'default' | 'accent' | 'warn' | 'danger' | 'muted';

interface PillProps {
  children: ReactNode;
  tone?: PillTone;
  icon?: IconName;
}

const TONES: Record<PillTone, string> = {
  default: 'bg-[var(--surface-hi)] text-[var(--fg)] border-[var(--border)]',
  accent: 'bg-[var(--accent-bg)] text-[var(--accent)] border-[var(--accent-border)]',
  warn: 'bg-[var(--warn-bg)] text-[var(--warn)] border-[var(--warn-border)]',
  danger: 'bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger-border)]',
  muted: 'bg-transparent text-[var(--muted)] border-[var(--border)]',
};

export function Pill({ children, tone = 'default', icon }: PillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider border ${TONES[tone]}`}
    >
      {icon && <Icon name={icon} size={10} />}
      {children}
    </span>
  );
}

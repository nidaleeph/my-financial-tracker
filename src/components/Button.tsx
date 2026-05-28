'use client';

import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type Variant = 'default' | 'primary' | 'ghost';

interface ButtonProps {
  children: ReactNode;
  variant?: Variant;
  icon?: IconName;
  onClick?: () => void;
  className?: string;
}

const VARIANTS: Record<Variant, string> = {
  default:
    'bg-[var(--surface-hi)] text-[var(--fg)] border border-[var(--border)] hover:border-[var(--border-hi)]',
  primary:
    'bg-[var(--accent)] text-[var(--accent-fg)] border border-[var(--accent)] hover:brightness-110',
  ghost: 'text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-hi)]',
};

export function Button({
  children,
  variant = 'default',
  icon,
  onClick,
  className = '',
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3 h-9 rounded-lg text-[13px] font-medium transition ${VARIANTS[variant]} ${className}`}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </button>
  );
}

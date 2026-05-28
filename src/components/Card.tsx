'use client';

import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
}

export function Card({ children, className = '', interactive = false, ...rest }: CardProps) {
  return (
    <div
      className={`relative bg-[var(--surface)] border border-[var(--border)] rounded-2xl ${
        interactive
          ? 'transition hover:border-[var(--border-hi)] hover:bg-[var(--surface-hi)]'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

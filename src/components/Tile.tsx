'use client';

import type { ReactNode } from 'react';

interface TileProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Tile({ children, className = '', onClick }: TileProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-[var(--surface)] border border-[var(--border)] rounded-2xl ${
        onClick ? 'active:scale-[0.99] transition cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

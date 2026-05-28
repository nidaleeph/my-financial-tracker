import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}

export function SectionHeader({ eyebrow, title, action }: SectionHeaderProps) {
  return (
    <div className="flex items-end justify-between mb-4">
      <div>
        {eyebrow && (
          <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)] mb-1.5 font-mono">
            {eyebrow}
          </div>
        )}
        <h2 className="text-2xl font-medium tracking-tight text-[var(--fg)]">{title}</h2>
      </div>
      {action}
    </div>
  );
}

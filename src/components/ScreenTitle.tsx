import { StatusDot } from './StatusDot';

interface ScreenTitleProps {
  eyebrow?: string;
  title: string;
  accent?: 'accent' | 'warn' | 'danger';
}

export function ScreenTitle({ eyebrow, title, accent }: ScreenTitleProps) {
  return (
    <div className="px-5 pt-5 pb-3">
      {eyebrow && (
        <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] font-mono mb-1.5 flex items-center gap-2">
          <StatusDot tone={accent || 'accent'} />
          {eyebrow}
        </div>
      )}
      <h1 className="text-[28px] font-medium tracking-tight text-[var(--fg)] leading-[1.1]">
        {title}
      </h1>
    </div>
  );
}

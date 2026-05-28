import { Card } from './Card';
import { Icon } from './Icon';
import { NumberRoll } from './NumberRoll';

interface KPIProps {
  label: string;
  value: number;
  delta?: string;
  trend?: 'up' | 'down';
  sub?: string;
  accent?: boolean;
  prefix?: string;
}

export function KPI({
  label,
  value,
  delta,
  trend,
  sub,
  accent = false,
  prefix = '₱',
}: KPIProps) {
  return (
    <Card className="p-5 flex flex-col gap-3 min-h-[140px]">
      <div className="flex items-start justify-between">
        <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">{label}</span>
        {trend && (
          <span
            className={`text-[10px] font-mono flex items-center gap-1 ${
              trend === 'up' ? 'text-[var(--accent)]' : 'text-[var(--danger)]'
            }`}
          >
            <Icon name={trend === 'up' ? 'arrowUp' : 'arrowDown'} size={10} />
            {delta}
          </span>
        )}
      </div>
      <div
        className={`font-mono ${
          accent ? 'text-[var(--accent)]' : 'text-[var(--fg)]'
        } text-[34px] leading-none tracking-tight`}
      >
        <NumberRoll value={value} prefix={prefix} />
      </div>
      {sub && <div className="text-xs text-[var(--muted)] mt-auto">{sub}</div>}
    </Card>
  );
}

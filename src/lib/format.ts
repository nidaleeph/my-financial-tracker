// Currency / number formatters. PHP only for now; symbol defaults to ₱.

export function fmtPHP(
  n: number,
  opts: { sign?: boolean; compact?: boolean; symbol?: string } = {},
) {
  const { sign = false, compact = false, symbol = '₱' } = opts;
  if (n == null || Number.isNaN(n)) return '—';
  let s: string;
  if (compact && Math.abs(n) >= 1000) {
    if (Math.abs(n) >= 1_000_000) s = (n / 1_000_000).toFixed(2) + 'M';
    else s = (n / 1000).toFixed(1) + 'K';
  } else {
    s = Math.abs(n).toLocaleString('en-US');
  }
  return (n < 0 ? '−' : sign ? '+' : '') + symbol + s;
}

export const fmtPct = (n: number, decimals = 0) =>
  `${(n * 100).toLocaleString('en-US', { maximumFractionDigits: decimals })}%`;

export const fmtCompact = (n: number) => {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(0) + 'K';
  return n.toLocaleString('en-US');
};

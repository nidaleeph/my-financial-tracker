'use client';

import { useEffect, useRef, useState } from 'react';

interface NumberRollProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  duration?: number;
}

export function NumberRoll({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
  duration = 700,
}: NumberRollProps) {
  const [displayed, setDisplayed] = useState(value);
  const rafRef = useRef(0);
  const fromRef = useRef(value);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    const from = fromRef.current;
    const to = value;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (to - from) * eased;
      setDisplayed(v);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else fromRef.current = to;
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value, duration]);

  const formatted = Math.abs(displayed).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = displayed < 0 ? '−' : '';
  return (
    <span className={`tabular-nums ${className}`}>
      {sign}
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  accent?: string;
  fill?: boolean;
}

export function Sparkline({
  data,
  width = 100,
  height = 28,
  accent = 'var(--accent)',
  fill = true,
}: SparklineProps) {
  if (!data || data.length === 0) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 2) - 1;
    return `${x},${y}`;
  });
  const path = `M ${points.join(' L ')}`;
  const area = `${path} L ${width},${height} L 0,${height} Z`;
  const lastY =
    height - ((data[data.length - 1] - min) / range) * (height - 2) - 1;
  return (
    <svg width={width} height={height} className="block">
      {fill && <path d={area} fill={accent} opacity="0.12" />}
      <path
        d={path}
        stroke={accent}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={width} cy={lastY} r="2" fill={accent} />
    </svg>
  );
}

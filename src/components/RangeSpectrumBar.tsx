import React from 'react';
import { ReferenceZone, ResultSeverity } from '../types/lab';

interface RangeSpectrumBarProps {
  value: string;
  scaleMin: number;
  scaleMax: number;
  zones: ReferenceZone[];
}

const ZONE_COLOR_MAP: Record<ResultSeverity, string> = {
  normal: 'bg-emerald-500/80',
  borderline: 'bg-amber-400/85',
  low: 'bg-amber-500/85',
  high: 'bg-rose-500/85',
  critical: 'bg-red-700',
};

export const RangeSpectrumBar: React.FC<RangeSpectrumBarProps> = ({
  value,
  scaleMin,
  scaleMax,
  zones,
}) => {
  const totalSpan = Math.max(scaleMax - scaleMin, 1);
  const numericValue = value.trim() !== '' ? Number(value) : NaN;
  const hasValidNumber = !Number.isNaN(numericValue);

  const clampedPercent = hasValidNumber
    ? Math.min(100, Math.max(0, ((numericValue - scaleMin) / totalSpan) * 100))
    : null;

  // Collect boundary ticks between zones
  const boundaryTicks = zones.slice(0, -1).map((z) => ({
    value: z.to,
    percent: Math.min(100, Math.max(0, ((z.to - scaleMin) / totalSpan) * 100)),
  }));

  return (
    <div className="mt-3 select-none" aria-hidden="true">
      <div className="relative h-2 w-full rounded-full bg-slate-100 overflow-visible flex">
        {zones.map((zone, index) => {
          const widthPct = Math.max(0, ((zone.to - zone.from) / totalSpan) * 100);
          const isFirst = index === 0;
          const isLast = index === zones.length - 1;
          return (
            <div
              key={`${zone.label}-${index}`}
              style={{ width: `${widthPct}%` }}
              className={`h-full ${ZONE_COLOR_MAP[zone.severity]} ${
                isFirst ? 'rounded-l-full' : ''
              } ${isLast ? 'rounded-r-full' : ''} border-r border-white/70 last:border-r-0`}
              title={`${zone.label} (${zone.from} – ${zone.to})`}
            />
          );
        })}

        {clampedPercent !== null && (
          <div
            style={{ left: `${clampedPercent}%` }}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-transform duration-150 ease-out"
          >
            <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-white shadow-sm" />
          </div>
        )}
      </div>

      <div className="relative h-4 mt-1 text-[11px] font-mono tabular-nums text-slate-400">
        {boundaryTicks.map((tick, idx) => (
          <span
            key={idx}
            style={{ left: `${tick.percent}%` }}
            className="absolute -translate-x-1/2"
          >
            {Number.isInteger(tick.value) ? tick.value : tick.value.toFixed(1)}
          </span>
        ))}
      </div>
    </div>
  );
};

import type { FC } from 'react';

import { formatPercent } from '@/lib/wasm';

export const Meter: FC<{ label: string; value: number; className: string }> = ({
  label,
  value,
  className
}) => (
  <div>
    <div className="mb-1 flex items-center justify-between text-xs">
      <span className="text-base-content/60 font-semibold">{label}</span>
      <span className="font-mono font-semibold">{formatPercent(value)}</span>
    </div>
    <div className="bg-base-300 h-2 overflow-hidden rounded-full">
      <div
        className={`h-full rounded-full ${className}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);

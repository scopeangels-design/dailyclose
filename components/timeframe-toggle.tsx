'use client';

import type { Timeframe } from '@/lib/timer';

interface TimeframeToggleProps {
  value: Timeframe;
  onChange: (timeframe: Timeframe) => void;
}

export function TimeframeToggle({ value, onChange }: TimeframeToggleProps) {
  const options: { value: Timeframe; label: string }[] = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
  ];

  return (
    <div className="inline-flex rounded-full bg-neutral-900 p-1 border border-neutral-800">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          data-track="select_timeframe"
          data-track-item={option.value}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
            value === option.value
              ? 'bg-neutral-800 text-white'
              : 'text-neutral-400 hover:text-neutral-300'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { HourlyTimingSlot } from '../types/portal';

interface VisitorTimingChartProps {
  slots: HourlyTimingSlot[];
  currentHourBucket: number;
}

type ChartMetric = 'visitors' | 'avgTimeSec';

export function VisitorTimingChart({
  slots,
  currentHourBucket,
}: VisitorTimingChartProps) {
  const [metric, setMetric] = useState<ChartMetric>('visitors');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeIndex = hoveredIndex !== null ? hoveredIndex : slots.findIndex((s) => s.hour === currentHourBucket);
  const inspectedSlot =
    activeIndex >= 0 && activeIndex < slots.length
      ? slots[activeIndex]
      : slots[Math.floor(slots.length / 2)];

  const maxValue = useMemo(() => {
    const rawMax = Math.max(
      ...slots.map((s) => (metric === 'visitors' ? s.visitors : s.avgTimeSec)),
      1
    );
    return metric === 'visitors'
      ? Math.ceil(rawMax / 500) * 500
      : Math.ceil(rawMax / 60) * 60;
  }, [slots, metric]);

  const yTicks = useMemo(() => {
    return [0, Math.round(maxValue * 0.33), Math.round(maxValue * 0.66), maxValue];
  }, [maxValue]);

  const svgWidth = 680;
  const svgHeight = 250;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const slotWidth = plotW / slots.length;
  const barWidth = Math.min(40, slotWidth * 0.52);

  const linePoints = slots
    .map((slot, i) => {
      const val = metric === 'visitors' ? slot.resultClicks : slot.avgTimeSec;
      const denom = metric === 'visitors' ? maxValue : maxValue;
      const x = padLeft + i * slotWidth + slotWidth / 2;
      const y = padTop + plotH - (val / denom) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <section
      id="visitor-chart-section"
      aria-labelledby="chart-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <h2 id="chart-heading" className="text-base font-semibold text-slate-900">
            Visitor Timing & Result Activity
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hourly visitor distribution and result inspection duration across today&apos;s window
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMetric('visitors')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'visitors'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Visitors & Clicks
          </button>
          <button
            type="button"
            onClick={() => setMetric('avgTimeSec')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'avgTimeSec'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Avg. Time (sec)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-6 items-center">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto min-w-[460px] select-none"
            role="img"
            aria-label="Hourly visitor timing bar chart"
          >
            {yTicks.map((tick) => {
              const y = padTop + plotH - (tick / maxValue) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[11px] font-mono"
                  >
                    {metric === 'visitors' ? tick : `${tick}s`}
                  </text>
                </g>
              );
            })}

            {slots.map((slot, index) => {
              const val = metric === 'visitors' ? slot.visitors : slot.avgTimeSec;
              const barH = Math.max(2, (val / maxValue) * plotH);
              const x = padLeft + index * slotWidth + (slotWidth - barWidth) / 2;
              const y = padTop + plotH - barH;
              const isCurrentHour = slot.hour === currentHourBucket;
              const isFocused = inspectedSlot.hour === slot.hour;

              return (
                <g
                  key={slot.hour}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setHoveredIndex(index)}
                >
                  <rect
                    x={padLeft + index * slotWidth}
                    y={padTop}
                    width={slotWidth}
                    height={plotH + padBottom}
                    fill="transparent"
                  />
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barH}
                    rx={4}
                    fill={
                      isCurrentHour
                        ? '#b91c1c'
                        : isFocused
                          ? '#0f172a'
                          : '#cbd5e1'
                    }
                    className="transition-colors duration-150"
                  />
                  <text
                    x={padLeft + index * slotWidth + slotWidth / 2}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className={`text-[11px] font-mono ${
                      isCurrentHour
                        ? 'fill-red-700 font-semibold'
                        : isFocused
                          ? 'fill-slate-900 font-semibold'
                          : 'fill-slate-500'
                    }`}
                  >
                    {slot.label}
                  </text>
                </g>
              );
            })}

            {metric === 'visitors' && (
              <polyline
                fill="none"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={linePoints}
                pointerEvents="none"
              />
            )}

            {metric === 'visitors' &&
              slots.map((slot, index) => {
                const cx = padLeft + index * slotWidth + slotWidth / 2;
                const cy = padTop + plotH - (slot.resultClicks / maxValue) * plotH;
                const isFocused = inspectedSlot.hour === slot.hour;
                return (
                  <circle
                    key={`dot-${slot.hour}`}
                    cx={cx}
                    cy={cy}
                    r={isFocused ? 4.5 : 3}
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="2"
                    pointerEvents="none"
                  />
                );
              })}
          </svg>
        </div>

        <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/70 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">
              Time Window
            </span>
            <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
              {inspectedSlot.label} – {String((inspectedSlot.hour + 2) % 24).padStart(2, '0')}:00
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Total Visitors</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {inspectedSlot.visitors.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Result Checks</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {inspectedSlot.resultClicks.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Avg. Visitor Stay</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {Math.floor(inspectedSlot.avgTimeSec / 60)}m {inspectedSlot.avgTimeSec % 60}s
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 text-xs">
            <div className="text-slate-500 mb-0.5">Top Checked Notice</div>
            <div className="font-medium text-slate-900 truncate" title={inspectedSlot.topResultTitle}>
              {inspectedSlot.topResultTitle}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-red-700 inline-block" aria-hidden="true" />
              <span>Your Hour</span>
            </span>
            {metric === 'visitors' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-slate-900 inline-block" aria-hidden="true" />
                <span>Result Clicks</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

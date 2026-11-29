import { useMemo, useState } from 'react';
import { HourlyBucket, VisitorEvent } from '../types/ambala';

interface DarkVisitorChartProps {
  hourlyBuckets: HourlyBucket[];
  currentHour: number;
  totalSiteVisitors: number;
  activeVisitorsNow: number;
  arrivalTimestamp: number;
  elapsedSeconds: number;
  logs: VisitorEvent[];
}

type MetricView = 'visitors' | 'avgStaySec';

interface GroupedSlot {
  startHour: number;
  label: string;
  visitors: number;
  refreshes: number;
  avgStaySec: number;
}

function formatClock(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(ts));
}

function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function DarkVisitorChart({
  hourlyBuckets,
  currentHour,
  totalSiteVisitors,
  activeVisitorsNow,
  arrivalTimestamp,
  elapsedSeconds,
  logs,
}: DarkVisitorChartProps) {
  const [metric, setMetric] = useState<MetricView>('visitors');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const groupedSlots: GroupedSlot[] = useMemo(() => {
    const groups: GroupedSlot[] = [];
    for (let start = 0; start < 24; start += 2) {
      const a = hourlyBuckets.find((b) => b.hour === start);
      const b = hourlyBuckets.find((b) => b.hour === start + 1);
      const visitors = (a?.visitors ?? 0) + (b?.visitors ?? 0);
      const refreshes = (a?.refreshes ?? 0) + (b?.refreshes ?? 0);
      const totalStay = (a?.totalStaySec ?? 0) + (b?.totalStaySec ?? 0);
      const samples = (a?.staySamples ?? 0) + (b?.staySamples ?? 0);
      groups.push({
        startHour: start,
        label: `${String(start).padStart(2, '0')}:00`,
        visitors,
        refreshes,
        avgStaySec: samples > 0 ? Math.round(totalStay / samples) : 0,
      });
    }
    return groups;
  }, [hourlyBuckets]);

  const currentSlotStart = Math.floor(currentHour / 2) * 2;
  const activeIndex =
    hoveredIdx !== null
      ? hoveredIdx
      : groupedSlots.findIndex((s) => s.startHour === currentSlotStart);

  const inspectedSlot =
    activeIndex >= 0 && activeIndex < groupedSlots.length
      ? groupedSlots[activeIndex]
      : groupedSlots[0];

  const maxValue = useMemo(() => {
    const raw = Math.max(
      ...groupedSlots.map((s) =>
        metric === 'visitors' ? Math.max(s.visitors, s.refreshes) : s.avgStaySec
      ),
      1
    );
    if (metric === 'visitors') {
      return Math.max(5, Math.ceil(raw / 5) * 5);
    }
    return Math.max(30, Math.ceil(raw / 30) * 30);
  }, [groupedSlots, metric]);

  const yTicks = useMemo(
    () => [0, Math.round(maxValue * 0.5), maxValue],
    [maxValue]
  );

  const svgWidth = 680;
  const svgHeight = 230;
  const padLeft = 42;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 32;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const slotWidth = plotW / groupedSlots.length;
  const barWidth = Math.min(30, slotWidth * 0.56);

  const linePoints = groupedSlots
    .map((slot, i) => {
      const val = metric === 'visitors' ? slot.refreshes : slot.avgStaySec;
      const x = padLeft + i * slotWidth + slotWidth / 2;
      const y = padTop + plotH - (val / maxValue) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  const latestLogs = logs.slice(0, 4);

  return (
    <section
      id="visitor-timing"
      aria-labelledby="visitor-timing-chart-heading"
      className="bg-[#1A1E24] border border-white/10 rounded-xl p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 id="visitor-timing-chart-heading" className="text-base font-semibold text-white">
            Visitor Timing &amp; Traffic Chart
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real visitors, refreshes, and session duration recorded across 2-hour windows
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#13161A] border border-white/10 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMetric('visitors')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'visitors'
                ? 'bg-[#C8F400] text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Visitors &amp; Refreshes
          </button>
          <button
            type="button"
            onClick={() => setMetric('avgStaySec')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              metric === 'avgStaySec'
                ? 'bg-[#C8F400] text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Avg. Stay (sec)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-white/10">
        <div>
          <div className="text-xs text-slate-400">Active Visitors Now</div>
          <div className="mt-1 font-mono tabular-nums text-base font-semibold text-[#C8F400]">
            {activeVisitorsNow}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Total Site Visitors</div>
          <div className="mt-1 font-mono tabular-nums text-base font-semibold text-white">
            {totalSiteVisitors}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Your Arrival Time</div>
          <div className="mt-1 font-mono tabular-nums text-base font-semibold text-white">
            {formatClock(arrivalTimestamp)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Your Time on Page</div>
          <div className="mt-1 font-mono tabular-nums text-base font-semibold text-[#FB923C]">
            {formatDuration(elapsedSeconds)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-6 items-center">
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto min-w-[480px] select-none"
            role="img"
            aria-label="Real-time hourly visitor timing chart"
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
                    stroke="#2A303B"
                    strokeWidth="1"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[11px] font-mono"
                  >
                    {metric === 'visitors' ? tick : `${tick}s`}
                  </text>
                </g>
              );
            })}

            {groupedSlots.map((slot, index) => {
              const val = metric === 'visitors' ? slot.visitors : slot.avgStaySec;
              const barH = val > 0 ? Math.max(4, (val / maxValue) * plotH) : 2;
              const x = padLeft + index * slotWidth + (slotWidth - barWidth) / 2;
              const y = padTop + plotH - barH;
              const isCurrentSlot = slot.startHour === currentSlotStart;
              const isFocused = inspectedSlot.startHour === slot.startHour;

              return (
                <g
                  key={slot.startHour}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(index)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx(index)}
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
                      val === 0
                        ? '#232832'
                        : isCurrentSlot
                          ? '#C8F400'
                          : isFocused
                            ? '#94A3B8'
                            : '#475569'
                    }
                    className="transition-colors duration-150"
                  />
                  <text
                    x={padLeft + index * slotWidth + slotWidth / 2}
                    y={svgHeight - 10}
                    textAnchor="middle"
                    className={`text-[10px] font-mono ${
                      isCurrentSlot
                        ? 'fill-[#C8F400] font-semibold'
                        : isFocused
                          ? 'fill-white font-semibold'
                          : 'fill-slate-400'
                    }`}
                  >
                    {slot.label.slice(0, 2)}h
                  </text>
                </g>
              );
            })}

            {metric === 'visitors' && (
              <polyline
                fill="none"
                stroke="#F97316"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={linePoints}
                pointerEvents="none"
              />
            )}

            {metric === 'visitors' &&
              groupedSlots.map((slot, index) => {
                const cx = padLeft + index * slotWidth + slotWidth / 2;
                const cy = padTop + plotH - (slot.refreshes / maxValue) * plotH;
                const isFocused = inspectedSlot.startHour === slot.startHour;
                return (
                  <circle
                    key={`pt-${slot.startHour}`}
                    cx={cx}
                    cy={cy}
                    r={isFocused ? 4.5 : 2.5}
                    fill="#1A1E24"
                    stroke="#F97316"
                    strokeWidth="2"
                    pointerEvents="none"
                  />
                );
              })}
          </svg>
        </div>

        <div className="bg-[#13161A] border border-white/10 rounded-lg p-4 space-y-3 text-xs">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-slate-400">Window</span>
            <span className="font-mono tabular-nums font-semibold text-white">
              {inspectedSlot.label} – {String((inspectedSlot.startHour + 2) % 24).padStart(2, '0')}:00
            </span>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Real Visitors</span>
              <span className="font-mono tabular-nums font-semibold text-white">
                {inspectedSlot.visitors}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Board Refreshes</span>
              <span className="font-mono tabular-nums font-semibold text-[#FB923C]">
                {inspectedSlot.refreshes}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Avg. Visitor Stay</span>
              <span className="font-mono tabular-nums font-semibold text-white">
                {formatDuration(inspectedSlot.avgStaySec)}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#C8F400] inline-block" aria-hidden="true" />
              <span>Current Window</span>
            </span>
            {metric === 'visitors' && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#F97316] inline-block" aria-hidden="true" />
                <span>Refreshes</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10">
        <h3 className="text-xs font-semibold text-slate-300 mb-3">
          Live Visitor Timing Log (Latest 4 Events)
        </h3>

        {latestLogs.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            Waiting for visitor activity...
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Visitor Time
                  </th>
                  <th scope="col" className="py-2 px-4 font-medium">
                    Action
                  </th>
                  <th scope="col" className="py-2 px-4 font-medium">
                    Target
                  </th>
                  <th scope="col" className="py-2 pl-4 text-right font-medium">
                    Stay Duration
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {latestLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                      {formatClock(log.timestamp)}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-white whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 text-slate-300">
                      {log.target}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-400 whitespace-nowrap">
                      {formatDuration(log.elapsedSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

import { VisitorEvent } from '../types/portal';

interface VisitorTimingPanelProps {
  arrivalTimestamp: number;
  elapsedSeconds: number;
  resultsCheckedCount: number;
  events: VisitorEvent[];
  onClearHistory: () => void;
}

function formatClockTime(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(ts));
}

function formatDuration(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function VisitorTimingPanel({
  arrivalTimestamp,
  elapsedSeconds,
  resultsCheckedCount,
  events,
  onClearHistory,
}: VisitorTimingPanelProps) {
  const recentEvents = events.slice(0, 4);

  return (
    <section
      aria-labelledby="visitor-timing-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
        <div>
          <h2 id="visitor-timing-heading" className="text-base font-semibold text-slate-900">
            Your Visitor Timing Log
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live session clock and timestamped record of the results you inspect
          </p>
        </div>

        {events.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 hover:underline whitespace-nowrap"
          >
            Clear Log
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500">Arrival Time</div>
          <div className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900">
            {formatClockTime(arrivalTimestamp)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Time on Site</div>
          <div className="mt-1 font-mono tabular-nums text-base font-semibold text-red-700">
            {formatDuration(elapsedSeconds)}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Results Checked</div>
          <div className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-900">
            {resultsCheckedCount}
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500">Timezone</div>
          <div className="mt-1 font-mono text-sm font-semibold text-slate-900 truncate">
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-semibold text-slate-600 mb-2.5">
          Recent Visitor Activity (Latest 4)
        </h3>
        {recentEvents.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">
            No results opened yet. Click any row in the Notice & Result Board to record a timestamped check.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Visitor Time
                  </th>
                  <th scope="col" className="py-2 px-4 font-medium">
                    Action
                  </th>
                  <th scope="col" className="py-2 px-4 font-medium">
                    Result / Notice
                  </th>
                  <th scope="col" className="py-2 pl-4 text-right font-medium">
                    Elapsed Stay
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatClockTime(ev.timestamp)}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {ev.action}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {ev.detail}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {formatDuration(ev.durationSec)}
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

import { useState } from 'react';
import { DailyRecord } from '../types/ambala';

interface MonthlyRecordChartProps {
  rows: DailyRecord[];
  displayDateLabel: string;
  boardNames: {
    chandigarh: string;
    desawar: string;
    db: string;
    sg: string;
  };
}

export function MonthlyRecordChart({
  rows,
  displayDateLabel,
  boardNames,
}: MonthlyRecordChartProps) {
  const [showAllDays, setShowAllDays] = useState(false);

  const displayedRows = showAllDays ? rows : rows.slice(-4);

  return (
    <section
      id="monthly-chart"
      aria-labelledby="monthly-chart-heading"
      className="bg-[#1A1E24] border border-white/10 rounded-xl overflow-hidden"
    >
      <div className="bg-[#0F1216] px-5 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="monthly-chart-heading"
            className="font-[family-name:var(--font-display)] text-xl font-bold tracking-wider uppercase text-white"
          >
            Monthly Record Chart
          </h2>
          <p className="text-xs font-mono tabular-nums text-slate-400 mt-0.5">
            {displayDateLabel} · Real visitor &amp; refresh counts by day ({displayedRows.length}{' '}
            {displayedRows.length === 1 ? 'day' : 'days'} shown)
          </p>
        </div>

        {rows.length > 4 && (
          <div className="flex items-center gap-1 p-1 bg-[#1A1E24] border border-white/10 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setShowAllDays(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !showAllDays
                  ? 'bg-[#C8F400] text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Latest 4 Days
            </button>
            <button
              type="button"
              onClick={() => setShowAllDays(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                showAllDays
                  ? 'bg-[#C8F400] text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              All Days ({rows.length})
            </button>
          </div>
        )}
      </div>

      {displayedRows.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-400">
          Recording first visitor entry...
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="bg-[#EAB308] text-slate-950 text-xs font-bold uppercase tracking-wider">
                <th scope="col" className="py-2.5 px-4 border-r border-slate-950/15 w-24">
                  DAY
                </th>
                <th scope="col" className="py-2.5 px-4 border-r border-slate-950/15">
                  {boardNames.chandigarh}
                </th>
                <th scope="col" className="py-2.5 px-4 border-r border-slate-950/15">
                  {boardNames.desawar}
                </th>
                <th scope="col" className="py-2.5 px-4 border-r border-slate-950/15">
                  {boardNames.db}
                </th>
                <th scope="col" className="py-2.5 px-4">
                  {boardNames.sg}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-mono tabular-nums text-sm">
              {displayedRows.map((row) => (
                <tr key={row.dateKey} className="hover:bg-white/5 transition-colors">
                  <td className="py-2.5 px-4 font-semibold text-[#FACC15] border-r border-white/10">
                    {row.dayLabel}
                  </td>
                  <td className="py-2.5 px-4 text-slate-100 border-r border-white/10">
                    {String(row.chandigarh).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4 text-slate-100 border-r border-white/10">
                    {String(row.desawar).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4 text-slate-100 border-r border-white/10">
                    {String(row.db).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4 text-slate-100">
                    {String(row.sg).padStart(2, '0')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

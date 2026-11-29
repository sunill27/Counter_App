import { useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { PortalCategory, PortalRecord } from '../types/portal';

interface ResultsTableProps {
  records: PortalRecord[];
  activeCategory: PortalCategory;
  onSelectCategory: (category: PortalCategory) => void;
  extraViewsById: Record<string, number>;
  onInspectRecord: (record: PortalRecord) => void;
}

const CATEGORY_TABS: { id: PortalCategory; label: string }[] = [
  { id: 'results', label: 'Latest Results' },
  { id: 'admit_cards', label: 'Admit Cards' },
  { id: 'latest_jobs', label: 'Latest Jobs' },
];

export function ResultsTable({
  records,
  activeCategory,
  onSelectCategory,
  extraViewsById,
  onInspectRecord,
}: ResultsTableProps) {
  const [query, setQuery] = useState('');

  const filtered = records
    .filter((r) => r.category === activeCategory)
    .filter((r) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
      );
    })
    .slice(0, 4);

  const getStatusColor = (status: PortalRecord['status']) => {
    switch (status) {
      case 'Declared':
        return 'text-emerald-700';
      case 'Active':
        return 'text-slate-700';
      case 'Closing Soon':
        return 'text-amber-700';
    }
  };

  return (
    <section
      aria-labelledby="results-board-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="results-board-heading" className="text-base font-semibold text-slate-900">
            Notice & Result Board
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectCategory(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeCategory === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter 4 rows..."
            aria-label="Filter notices"
            className="w-full h-9 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-red-700 focus:ring-2 focus:ring-red-700/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="text-sm font-medium text-slate-900 mb-1">
            No matching rows in this section
          </p>
          <p className="text-xs text-slate-500 mb-4">
            Clear your filter or switch tabs to inspect the 4 listed entries.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th scope="col" className="py-3 pl-5 pr-4">
                  Result / Notification
                </th>
                <th scope="col" className="py-3 px-4">
                  Department
                </th>
                <th scope="col" className="py-3 px-4 whitespace-nowrap">
                  Date & Status
                </th>
                <th scope="col" className="py-3 pl-4 pr-5 text-right whitespace-nowrap">
                  Visitor Timing & Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((row) => {
                const totalViews = row.baseViews + (extraViewsById[row.id] ?? 0);
                return (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/90 transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-4 align-middle">
                      <button
                        type="button"
                        onClick={() => onInspectRecord(row)}
                        className="text-left font-semibold text-slate-900 hover:text-red-700 transition-colors focus-visible:outline-none focus-visible:underline"
                      >
                        {row.title}
                      </button>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {row.vacancies}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle text-slate-700">
                      {row.department}
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="font-mono tabular-nums text-xs text-slate-800">
                        {row.releaseDate}
                      </div>
                      <div className={`text-xs font-medium mt-0.5 ${getStatusColor(row.status)}`}>
                        {row.status}
                      </div>
                    </td>

                    <td className="py-3.5 pl-4 pr-5 align-middle text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-4">
                        <div className="text-right">
                          <div className="font-mono tabular-nums text-xs text-slate-800">
                            Peak {row.peakVisitorWindow}
                          </div>
                          <div className="font-mono tabular-nums text-xs text-slate-500 mt-0.5">
                            {totalViews.toLocaleString()} views · {row.avgDurationSec}s avg
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onInspectRecord(row)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

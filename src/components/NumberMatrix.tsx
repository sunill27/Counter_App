import { useMemo } from 'react';
import { NumberEntry } from '../types/entry';

interface NumberMatrixProps {
  entries: NumberEntry[];
  activeFilterNumber: number | null;
  selectedComposerNumber: number | null;
  onSelectNumber: (num: number, hasEntries: boolean) => void;
  onClearFilter: () => void;
  compact?: boolean;
}

const ONE_TO_HUNDRED = Array.from({ length: 100 }, (_, i) => i + 1);

export function NumberMatrix({
  entries,
  activeFilterNumber,
  selectedComposerNumber,
  onSelectNumber,
  onClearFilter,
  compact = false,
}: NumberMatrixProps) {
  const countsByNumber = useMemo(() => {
    const map = new Map<number, number>();
    for (const entry of entries) {
      map.set(entry.number, (map.get(entry.number) ?? 0) + 1);
    }
    return map;
  }, [entries]);

  const coveredCount = countsByNumber.size;

  return (
    <section
      aria-labelledby="matrix-heading"
      className="bg-white border border-slate-200 rounded-xl p-5"
    >
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <h2 id="matrix-heading" className="text-sm font-semibold text-slate-900">
          1–100 Overview
        </h2>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {coveredCount}/100 used
        </span>
      </div>

      <p className="text-xs text-slate-500 mb-4 leading-relaxed">
        Click an empty number to add it, or click a filled number to filter its entries.
      </p>

      <div
        className={`grid grid-cols-10 ${compact ? 'gap-1' : 'gap-1.5 sm:gap-2'}`}
        role="grid"
        aria-label="Numbers 1 through 100"
      >
        {ONE_TO_HUNDRED.map((num) => {
          const count = countsByNumber.get(num) ?? 0;
          const isFilled = count > 0;
          const isFiltered = activeFilterNumber === num;
          const isSelectedInComposer = selectedComposerNumber === num;

          let cellClasses =
            'bg-slate-50 text-slate-500 border-slate-200 hover:border-blue-400 hover:text-blue-700 hover:bg-blue-50/60';

          if (isFiltered) {
            cellClasses =
              'bg-blue-600 text-white border-blue-600 font-semibold ring-2 ring-blue-600/25';
          } else if (isFilled) {
            cellClasses =
              'bg-slate-900 text-white border-slate-900 font-semibold hover:bg-slate-800';
          } else if (isSelectedInComposer) {
            cellClasses =
              'bg-blue-50 text-blue-700 border-blue-500 font-semibold';
          }

          return (
            <button
              key={num}
              type="button"
              onClick={() => onSelectNumber(num, isFilled)}
              aria-label={
                isFilled
                  ? `Number ${num}, ${count} ${count === 1 ? 'entry' : 'entries'}${isFiltered ? ', filtered' : ''}`
                  : `Number ${num}, empty, click to add`
              }
              aria-pressed={isFiltered}
              className={`relative aspect-square min-h-[28px] flex items-center justify-center rounded-md border font-mono tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                compact ? 'text-[11px]' : 'text-xs sm:text-sm'
              } ${cellClasses}`}
            >
              <span>{num}</span>
              {count > 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full text-[9px] font-sans font-bold flex items-center justify-center ${
                    isFiltered
                      ? 'bg-white text-blue-700 border border-blue-600'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-900 inline-block" aria-hidden="true" />
            <span>Added</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-100 border border-slate-300 inline-block" aria-hidden="true" />
            <span>Empty</span>
          </span>
        </div>
        {activeFilterNumber !== null && (
          <button
            type="button"
            onClick={onClearFilter}
            className="text-blue-600 hover:text-blue-700 font-medium hover:underline whitespace-nowrap"
          >
            Show all
          </button>
        )}
      </div>
    </section>
  );
}

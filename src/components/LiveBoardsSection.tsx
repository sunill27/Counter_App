import { useState } from 'react';
import { RefreshCw, Check } from 'lucide-react';
import { BoardRecord } from '../types/ambala';

interface LiveBoardsSectionProps {
  boards: BoardRecord[];
  displayDateLabel: string;
  refreshingBoardId: string | null;
  onRefreshBoard: (board: BoardRecord) => void;
}

export function LiveBoardsSection({
  boards,
  displayDateLabel,
  refreshingBoardId,
  onRefreshBoard,
}: LiveBoardsSectionProps) {
  const [recentlyRefreshedId, setRecentlyRefreshedId] = useState<string | null>(null);

  const visibleBoards = boards.slice(0, 4);

  const handleRefresh = (board: BoardRecord) => {
    onRefreshBoard(board);
    setRecentlyRefreshedId(board.id);
    window.setTimeout(() => {
      setRecentlyRefreshedId((curr) => (curr === board.id ? null : curr));
    }, 1400);
  };

  return (
    <section id="live-results" aria-labelledby="live-results-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 id="live-results-heading" className="text-base font-semibold text-white">
            Live Passing Boards
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
            {displayDateLabel} · Live server-tracked visitor &amp; refresh counts per board
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleBoards.map((board) => {
          const isRefreshed = recentlyRefreshedId === board.id;
          const isPending = refreshingBoardId === board.id;
          const totalLiveCount = board.visitors + board.refreshes;

          return (
            <article
              key={board.id}
              className="bg-[#1A1E24] border border-white/10 rounded-xl p-5 sm:p-6 flex flex-col items-center text-center"
            >
              <div className="text-xs font-mono tabular-nums text-slate-400">
                {displayDateLabel} · {board.resultTime}
              </div>

              <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-wide text-white">
                {board.name}
              </h3>

              <div className="my-3 font-mono tabular-nums text-4xl sm:text-5xl font-bold text-[#F87171]">
                {String(totalLiveCount).padStart(2, '0')}
              </div>

              <div className="text-xs font-mono tabular-nums text-slate-400 mb-3">
                {board.visitors} {board.visitors === 1 ? 'visitor' : 'visitors'} ·{' '}
                {board.refreshes} {board.refreshes === 1 ? 'refresh' : 'refreshes'}
              </div>

              {board.note.trim() && (
                <p className="text-xs text-slate-300 mb-4 max-w-sm">
                  {board.note}
                </p>
              )}

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleRefresh(board)}
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#146C2E] hover:bg-[#167B34] active:bg-[#115925] disabled:opacity-60 text-white font-semibold text-sm rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8F400]"
              >
                {isRefreshed ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Refreshed</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className={`w-4 h-4 ${isPending ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

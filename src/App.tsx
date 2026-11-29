import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnalyticsPayload, BoardRecord } from './types/ambala';
import { AmbalaHeader } from './components/AmbalaHeader';
import { LiveBoardsSection } from './components/LiveBoardsSection';
import { MonthlyRecordChart } from './components/MonthlyRecordChart';
import { DarkVisitorChart } from './components/DarkVisitorChart';
import { AdminDrawer } from './components/AdminDrawer';

function getSessionId(): string {
  const key = 'ambala_visitor_session_id';
  try {
    const existing = sessionStorage.getItem(key);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sid_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(key, generated);
    return generated;
  } catch {
    return `sid_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }
}

function getLocalDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(ts: number): string {
  const date = new Date(ts);
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  const day = String(date.getDate()).padStart(2, '0');
  const month = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
  const year = date.getFullYear();
  return `${weekday},${day}/${month}/${year}`;
}

export default function App() {
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshingBoardId, setRefreshingBoardId] = useState<string | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const [sessionId] = useState<string>(() => getSessionId());
  const [arrivalTimestamp] = useState<number>(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const displayDateLabel = useMemo(() => formatDisplayDate(arrivalTimestamp), [arrivalTimestamp]);
  const currentHour = useMemo(() => new Date(arrivalTimestamp).getHours(), [arrivalTimestamp]);

  const registerVisit = useCallback(async () => {
    try {
      const res = await fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          hour: new Date().getHours(),
          dayKey: getLocalDateKey(Date.now()),
        }),
      });
      if (!res.ok) throw new Error('Failed to load visitor analytics');
      const data = (await res.json()) as AnalyticsPayload;
      setAnalytics(data);
      setLoadError(null);
    } catch {
      setLoadError('Unable to reach visitor tracking server.');
    }
  }, [sessionId]);

  const fetchLatestAnalytics = useCallback(async () => {
    try {
      const res = await fetch('/api/analytics');
      if (!res.ok) return;
      const data = (await res.json()) as AnalyticsPayload;
      setAnalytics(data);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  useEffect(() => {
    void registerVisit();
  }, [registerVisit]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - arrivalTimestamp) / 1000)));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [arrivalTimestamp]);

  useEffect(() => {
    const heartbeat = window.setInterval(() => {
      const elapsed = Math.max(0, Math.floor((Date.now() - arrivalTimestamp) / 1000));
      void fetch('/api/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          hour: new Date(arrivalTimestamp).getHours(),
          elapsedSec: elapsed,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((resData: { activeVisitorsNow?: number } | null) => {
          if (resData && typeof resData.activeVisitorsNow === 'number') {
            setAnalytics((prev) =>
              prev ? { ...prev, activeVisitorsNow: resData.activeVisitorsNow! } : prev
            );
          }
        })
        .catch(() => {});

      void fetchLatestAnalytics();
    }, 10000);

    const handlePageHide = () => {
      const elapsed = Math.max(0, Math.floor((Date.now() - arrivalTimestamp) / 1000));
      const payload = JSON.stringify({
        sessionId,
        hour: new Date(arrivalTimestamp).getHours(),
        elapsedSec: elapsed,
      });
      navigator.sendBeacon('/api/heartbeat', new Blob([payload], { type: 'application/json' }));
    };

    window.addEventListener('pagehide', handlePageHide);
    return () => {
      window.clearInterval(heartbeat);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [arrivalTimestamp, sessionId, fetchLatestAnalytics]);

  const handleRefreshBoard = async (board: BoardRecord) => {
    setRefreshingBoardId(board.id);
    try {
      const elapsed = Math.max(0, Math.floor((Date.now() - arrivalTimestamp) / 1000));
      const res = await fetch(`/api/boards/${encodeURIComponent(board.id)}/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          hour: new Date().getHours(),
          dayKey: getLocalDateKey(Date.now()),
          elapsedSec: elapsed,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as AnalyticsPayload;
        setAnalytics(data);
      }
    } finally {
      setRefreshingBoardId(null);
    }
  };

  const handleSaveBoardMeta = async (
    id: string,
    name: string,
    resultTime: string,
    note: string
  ) => {
    const res = await fetch('/api/admin/board', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, resultTime, note }),
    });
    if (res.ok) {
      const data = (await res.json()) as AnalyticsPayload;
      setAnalytics(data);
    }
  };

  const handleResetCounters = async () => {
    const res = await fetch('/api/admin/reset', { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as AnalyticsPayload;
      setAnalytics(data);
    }
  };

  const boardNames = useMemo(() => {
    const findName = (id: string, fallback: string) =>
      analytics?.boards.find((b) => b.id === id)?.name ?? fallback;
    return {
      chandigarh: findName('chandigarh-bazar', 'Chandigarh Bazar'),
      desawar: findName('desawar', 'Desawar'),
      db: findName('db', 'DB'),
      sg: findName('sg', 'SG'),
    };
  }, [analytics]);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#13161A] text-slate-100">
      <AmbalaHeader
        isAdminOpen={isAdminOpen}
        onToggleAdmin={() => setIsAdminOpen((prev) => !prev)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section aria-label="Overview hero" className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#F97316]">
            AMBALA CITY · RESULTS
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight uppercase leading-[0.94] text-balance">
            <span className="block text-white">EVERY SCORE.</span>
            <span className="block text-[#C8F400]">EVERY MATCH.</span>
          </h1>
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-400 font-mono tabular-nums">
            <span>{displayDateLabel}</span>
            <span aria-hidden="true">·</span>
            <span>
              {analytics ? `${analytics.totalSiteVisitors} real site visitors` : 'Connecting...'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {analytics ? `${analytics.activeVisitorsNow} active now` : 'Live visitor timing'}
            </span>
          </div>
        </section>

        {loadError && (
          <div className="bg-red-950/50 border border-red-800/60 rounded-xl p-4 flex items-center justify-between gap-4 text-sm text-red-200">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => void registerVisit()}
              className="px-3.5 py-1.5 text-xs font-semibold bg-red-700 hover:bg-red-600 text-white rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {!analytics ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-52 bg-[#1A1E24] border border-white/10 rounded-xl animate-pulse"
                />
              ))}
            </div>
            <div className="h-56 bg-[#1A1E24] border border-white/10 rounded-xl animate-pulse" />
          </div>
        ) : (
          <>
            <LiveBoardsSection
              boards={analytics.boards}
              displayDateLabel={displayDateLabel}
              refreshingBoardId={refreshingBoardId}
              onRefreshBoard={handleRefreshBoard}
            />

            <MonthlyRecordChart
              rows={analytics.daily}
              displayDateLabel={displayDateLabel}
              boardNames={boardNames}
            />

            <DarkVisitorChart
              hourlyBuckets={analytics.hourly}
              currentHour={currentHour}
              totalSiteVisitors={analytics.totalSiteVisitors}
              activeVisitorsNow={analytics.activeVisitorsNow}
              arrivalTimestamp={arrivalTimestamp}
              elapsedSeconds={elapsedSeconds}
              logs={analytics.recentEvents}
            />
          </>
        )}
      </main>

      <footer className="border-t border-white/10 py-8 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-400">
          © Ambalacitypassing
        </div>
      </footer>

      {analytics && (
        <AdminDrawer
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          boards={analytics.boards}
          onSaveBoardMeta={handleSaveBoardMeta}
          onResetCounters={handleResetCounters}
        />
      )}
    </div>
  );
}

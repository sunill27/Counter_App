import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface BoardRecord {
  id: string;
  name: string;
  visitors: number;
  refreshes: number;
  resultTime: string;
  note: string;
  lastRefreshedAt: number | null;
}

interface HourlyBucket {
  hour: number;
  label: string;
  visitors: number;
  refreshes: number;
  totalStaySec: number;
  staySamples: number;
}

interface DailyRecord {
  dateKey: string; // YYYY-MM-DD
  dayLabel: string; // DD
  siteVisitors: number;
  chandigarh: number;
  desawar: number;
  db: number;
  sg: number;
  note?: string;
}

interface VisitorEvent {
  id: string;
  timestamp: number;
  action: string;
  target: string;
  elapsedSec: number;
}

interface PersistedStore {
  totalSiteVisitors: number;
  seenSessionIds: string[];
  boards: BoardRecord[];
  hourlyBuckets: Record<number, HourlyBucket>;
  dailyRecords: Record<string, DailyRecord>;
  recentEvents: VisitorEvent[];
}

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'visitor-store.json');

function createDefaultHourlyBuckets(): Record<number, HourlyBucket> {
  const buckets: Record<number, HourlyBucket> = {};
  for (let h = 0; h < 24; h += 1) {
    buckets[h] = {
      hour: h,
      label: `${String(h).padStart(2, '0')}:00`,
      visitors: 0,
      refreshes: 0,
      totalStaySec: 0,
      staySamples: 0,
    };
  }
  return buckets;
}

function createInitialStore(): PersistedStore {
  return {
    totalSiteVisitors: 0,
    seenSessionIds: [],
    boards: [
      {
        id: 'chandigarh-bazar',
        name: 'Chandigarh Bazar',
        visitors: 0,
        refreshes: 0,
        resultTime: 'Live',
        note: '',
        lastRefreshedAt: null,
      },
      {
        id: 'desawar',
        name: 'Desawar',
        visitors: 0,
        refreshes: 0,
        resultTime: 'Live',
        note: '',
        lastRefreshedAt: null,
      },
      {
        id: 'db',
        name: 'DB',
        visitors: 0,
        refreshes: 0,
        resultTime: 'Live',
        note: '',
        lastRefreshedAt: null,
      },
      {
        id: 'sg',
        name: 'SG',
        visitors: 0,
        refreshes: 0,
        resultTime: 'Live',
        note: '',
        lastRefreshedAt: null,
      },
    ],
    hourlyBuckets: createDefaultHourlyBuckets(),
    dailyRecords: {},
    recentEvents: [],
  };
}

function loadStore(): PersistedStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return createInitialStore();
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const base = createInitialStore();
    return {
      totalSiteVisitors:
        typeof parsed.totalSiteVisitors === 'number' ? parsed.totalSiteVisitors : 0,
      seenSessionIds: Array.isArray(parsed.seenSessionIds) ? parsed.seenSessionIds : [],
      boards: Array.isArray(parsed.boards) && parsed.boards.length > 0 ? parsed.boards : base.boards,
      hourlyBuckets: {
        ...base.hourlyBuckets,
        ...(parsed.hourlyBuckets ?? {}),
      },
      dailyRecords: parsed.dailyRecords ?? {},
      recentEvents: Array.isArray(parsed.recentEvents) ? parsed.recentEvents : [],
    };
  } catch {
    return createInitialStore();
  }
}

function saveStore(store: PersistedStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // Ignore filesystem errors in read-only edge cases
  }
}

function clampHour(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > 23) {
    return new Date().getHours();
  }
  return n;
}

function normalizeDateKey(raw: unknown): string {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function ensureDailyRecord(store: PersistedStore, dateKey: string): DailyRecord {
  if (!store.dailyRecords[dateKey]) {
    const dayLabel = dateKey.slice(8, 10);
    store.dailyRecords[dateKey] = {
      dateKey,
      dayLabel,
      siteVisitors: 0,
      chandigarh: 0,
      desawar: 0,
      db: 0,
      sg: 0,
    };
  }
  return store.dailyRecords[dateKey];
}

async function startServer() {
  const app = express();
  app.use(express.json());

  let store = loadStore();
  const activeSessions = new Map<string, { lastSeen: number; maxStaySec: number; hour: number }>();

  const getActiveVisitorsNow = (): number => {
    const cutoff = Date.now() - 35_000;
    let count = 0;
    for (const [sid, info] of activeSessions.entries()) {
      if (info.lastSeen >= cutoff) {
        count += 1;
      } else {
        activeSessions.delete(sid);
      }
    }
    return count;
  };

  const buildPayload = () => {
    const hourlyList = Object.values(store.hourlyBuckets).sort((a, b) => a.hour - b.hour);
    const dailyList = Object.values(store.dailyRecords).sort((a, b) =>
      a.dateKey.localeCompare(b.dateKey)
    );
    return {
      totalSiteVisitors: store.totalSiteVisitors,
      activeVisitorsNow: getActiveVisitorsNow(),
      boards: store.boards,
      hourly: hourlyList,
      daily: dailyList,
      recentEvents: store.recentEvents.slice(0, 20),
    };
  };

  app.get('/api/analytics', (_req, res) => {
    res.json(buildPayload());
  });

  app.post('/api/visit', (req, res) => {
    const sessionId =
      typeof req.body?.sessionId === 'string' && req.body.sessionId.trim()
        ? req.body.sessionId.trim().slice(0, 80)
        : `anon_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const hour = clampHour(req.body?.hour);
    const dateKey = normalizeDateKey(req.body?.dayKey);

    activeSessions.set(sessionId, {
      lastSeen: Date.now(),
      maxStaySec: 0,
      hour,
    });

    if (!store.seenSessionIds.includes(sessionId)) {
      store.seenSessionIds.push(sessionId);
      if (store.seenSessionIds.length > 5000) {
        store.seenSessionIds = store.seenSessionIds.slice(-3000);
      }
      store.totalSiteVisitors += 1;
      store.hourlyBuckets[hour].visitors += 1;

      const dayRow = ensureDailyRecord(store, dateKey);
      dayRow.siteVisitors += 1;

      for (const board of store.boards) {
        board.visitors += 1;
      }
      dayRow.chandigarh += 1;
      dayRow.desawar += 1;
      dayRow.db += 1;
      dayRow.sg += 1;

      store.recentEvents = [
        {
          id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          timestamp: Date.now(),
          action: 'Visitor Arrived',
          target: 'Landing Page (All Boards)',
          elapsedSec: 0,
        },
        ...store.recentEvents,
      ].slice(0, 30);

      saveStore(store);
    }

    res.json(buildPayload());
  });

  app.post('/api/boards/:id/refresh', (req, res) => {
    const boardId = req.params.id;
    const board = store.boards.find((b) => b.id === boardId);
    if (!board) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }

    const sessionId =
      typeof req.body?.sessionId === 'string' && req.body.sessionId.trim()
        ? req.body.sessionId.trim().slice(0, 80)
        : '';
    const hour = clampHour(req.body?.hour);
    const dateKey = normalizeDateKey(req.body?.dayKey);
    const elapsedSec = Math.max(0, Math.floor(Number(req.body?.elapsedSec) || 0));

    if (sessionId) {
      const prev = activeSessions.get(sessionId);
      activeSessions.set(sessionId, {
        lastSeen: Date.now(),
        maxStaySec: Math.max(prev?.maxStaySec ?? 0, elapsedSec),
        hour,
      });
    }

    board.refreshes += 1;
    board.lastRefreshedAt = Date.now();
    store.hourlyBuckets[hour].refreshes += 1;

    const dayRow = ensureDailyRecord(store, dateKey);
    if (board.id === 'chandigarh-bazar') dayRow.chandigarh += 1;
    if (board.id === 'desawar') dayRow.desawar += 1;
    if (board.id === 'db') dayRow.db += 1;
    if (board.id === 'sg') dayRow.sg += 1;

    store.recentEvents = [
      {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        action: 'Board Refresh',
        target: board.name,
        elapsedSec,
      },
      ...store.recentEvents,
    ].slice(0, 30);

    saveStore(store);
    res.json(buildPayload());
  });

  app.post('/api/heartbeat', (req, res) => {
    const sessionId =
      typeof req.body?.sessionId === 'string' && req.body.sessionId.trim()
        ? req.body.sessionId.trim().slice(0, 80)
        : '';
    const hour = clampHour(req.body?.hour);
    const elapsedSec = Math.max(0, Math.floor(Number(req.body?.elapsedSec) || 0));

    if (sessionId) {
      const prev = activeSessions.get(sessionId);
      const prevMax = prev?.maxStaySec ?? 0;
      const delta = Math.max(0, elapsedSec - prevMax);
      if (delta > 0) {
        if (prevMax === 0) {
          store.hourlyBuckets[hour].staySamples += 1;
        }
        store.hourlyBuckets[hour].totalStaySec += delta;
        saveStore(store);
      }
      activeSessions.set(sessionId, {
        lastSeen: Date.now(),
        maxStaySec: Math.max(prevMax, elapsedSec),
        hour,
      });
    }

    res.json({ activeVisitorsNow: getActiveVisitorsNow() });
  });

  app.post('/api/admin/board', (req, res) => {
    const { id, name, resultTime, note } = req.body ?? {};
    const board = store.boards.find((b) => b.id === id);
    if (!board) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }
    if (typeof name === 'string' && name.trim()) {
      board.name = name.trim().slice(0, 48);
    }
    if (typeof resultTime === 'string' && resultTime.trim()) {
      board.resultTime = resultTime.trim().slice(0, 32);
    }
    if (typeof note === 'string') {
      board.note = note.trim().slice(0, 200);
    }
    saveStore(store);
    res.json(buildPayload());
  });

  app.post('/api/admin/daily-note', (req, res) => {
    const dateKey = normalizeDateKey(req.body?.dateKey);
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 200) : '';
    const row = ensureDailyRecord(store, dateKey);
    row.note = note;
    saveStore(store);
    res.json(buildPayload());
  });

  app.post('/api/admin/reset', (_req, res) => {
    store = createInitialStore();
    activeSessions.clear();
    saveStore(store);
    res.json(buildPayload());
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();

export interface BoardRecord {
  id: string;
  name: string;
  visitors: number;
  refreshes: number;
  resultTime: string;
  note: string;
  lastRefreshedAt: number | null;
}

export interface HourlyBucket {
  hour: number;
  label: string;
  visitors: number;
  refreshes: number;
  totalStaySec: number;
  staySamples: number;
}

export interface DailyRecord {
  dateKey: string;
  dayLabel: string;
  siteVisitors: number;
  chandigarh: number;
  desawar: number;
  db: number;
  sg: number;
  note?: string;
}

export interface VisitorEvent {
  id: string;
  timestamp: number;
  action: string;
  target: string;
  elapsedSec: number;
}

export interface AnalyticsPayload {
  totalSiteVisitors: number;
  activeVisitorsNow: number;
  boards: BoardRecord[];
  hourly: HourlyBucket[];
  daily: DailyRecord[];
  recentEvents: VisitorEvent[];
}

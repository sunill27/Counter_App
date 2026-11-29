export type PortalCategory = 'results' | 'admit_cards' | 'latest_jobs';

export interface SampleRollResult {
  rollNumber: string;
  candidateName: string;
  score: string;
  outcome: 'Qualified' | 'Not Qualified';
}

export interface PortalRecord {
  id: string;
  category: PortalCategory;
  title: string;
  department: string;
  releaseDate: string;
  status: 'Declared' | 'Active' | 'Closing Soon';
  peakVisitorWindow: string;
  baseViews: number;
  avgDurationSec: number;
  vacancies: string;
  summary: string;
  sampleRolls: SampleRollResult[];
}

export interface HourlyTimingSlot {
  hour: number; // 0-23
  label: string;
  visitors: number;
  resultClicks: number;
  avgTimeSec: number;
  topResultTitle: string;
}

export interface VisitorEvent {
  id: string;
  timestamp: number;
  action: string;
  detail: string;
  durationSec: number;
}

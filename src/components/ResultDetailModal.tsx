import React, { useEffect, useState } from 'react';
import { X, Search } from 'lucide-react';
import { PortalRecord, SampleRollResult } from '../types/portal';

interface ResultDetailModalProps {
  record: PortalRecord | null;
  allRecords: PortalRecord[];
  extraViews: number;
  onClose: () => void;
  onSelectRecord: (record: PortalRecord) => void;
  onLogRollCheck: (recordTitle: string, rollNumber: string) => void;
}

export function ResultDetailModal({
  record,
  allRecords,
  extraViews,
  onClose,
  onSelectRecord,
  onLogRollCheck,
}: ResultDetailModalProps) {
  const [rollQuery, setRollQuery] = useState('');
  const [lookupResult, setLookupResult] = useState<SampleRollResult | 'not_found' | null>(null);

  useEffect(() => {
    setRollQuery('');
    setLookupResult(null);
  }, [record?.id]);

  useEffect(() => {
    if (!record) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [record, onClose]);

  if (!record) return null;

  const recordsWithRolls = allRecords.filter((r) => r.sampleRolls.length > 0);
  const totalViews = record.baseViews + extraViews;

  const handleCheckRoll = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rollQuery.trim();
    if (!trimmed) return;
    const match = record.sampleRolls.find((s) => s.rollNumber === trimmed);
    setLookupResult(match ?? 'not_found');
    onLogRollCheck(record.title, trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-record-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-red-700 mb-0.5">
              {record.department}
            </div>
            <h2 id="modal-record-title" className="text-lg font-bold text-slate-900">
              {record.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close result details"
            className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">
            {record.summary}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 border-y border-slate-200 text-xs">
            <div>
              <div className="text-slate-500">Date</div>
              <div className="mt-1 font-mono font-semibold text-slate-900">
                {record.releaseDate}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Status</div>
              <div className="mt-1 font-semibold text-slate-900">
                {record.status}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Peak Timing</div>
              <div className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
                {record.peakVisitorWindow}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Total Views</div>
              <div className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
                {totalViews.toLocaleString()}
              </div>
            </div>
          </div>

          {record.sampleRolls.length > 0 ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-700">
                  Quick Roll Number Result Check
                </h3>
                <select
                  aria-label="Switch exam for roll number lookup"
                  value={record.id}
                  onChange={(e) => {
                    const next = recordsWithRolls.find((r) => r.id === e.target.value);
                    if (next) onSelectRecord(next);
                  }}
                  className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-slate-50 text-slate-700 focus:outline-none focus:border-red-700"
                >
                  {recordsWithRolls.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleCheckRoll} className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={rollQuery}
                    onChange={(e) => setRollQuery(e.target.value)}
                    placeholder="Enter Roll Number..."
                    className="w-full h-10 pl-9 pr-3 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-red-700 focus:ring-2 focus:ring-red-700/15"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Check Result
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Sample roll numbers:</span>
                {record.sampleRolls.map((sample) => (
                  <button
                    key={sample.rollNumber}
                    type="button"
                    onClick={() => {
                      setRollQuery(sample.rollNumber);
                      setLookupResult(sample);
                      onLogRollCheck(record.title, sample.rollNumber);
                    }}
                    className="font-mono text-red-700 hover:underline"
                  >
                    {sample.rollNumber}
                  </button>
                ))}
              </div>

              {lookupResult && (
                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 text-sm">
                  {lookupResult === 'not_found' ? (
                    <p className="text-slate-700">
                      No matching record for roll number{' '}
                      <span className="font-mono font-semibold">{rollQuery}</span> in this sample index.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <div className="text-slate-500">Roll No.</div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5">
                          {lookupResult.rollNumber}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Candidate</div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {lookupResult.candidateName}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Score / Detail</div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5">
                          {lookupResult.score}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">Outcome</div>
                        <div
                          className={`font-semibold mt-0.5 ${
                            lookupResult.outcome === 'Qualified'
                              ? 'text-emerald-700'
                              : 'text-red-700'
                          }`}
                        >
                          {lookupResult.outcome}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-600">
              Application intake is currently open ({record.vacancies}). Roll number scorecards are published after the examination window closes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

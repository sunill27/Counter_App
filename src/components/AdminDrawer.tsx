import React, { useEffect, useState } from 'react';
import { X, RotateCcw, Check } from 'lucide-react';
import { BoardRecord } from '../types/ambala';

interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  boards: BoardRecord[];
  onSaveBoardMeta: (id: string, name: string, resultTime: string, note: string) => Promise<void>;
  onResetCounters: () => Promise<void>;
}

export function AdminDrawer({
  isOpen,
  onClose,
  boards,
  onSaveBoardMeta,
  onResetCounters,
}: AdminDrawerProps) {
  const [selectedId, setSelectedId] = useState<string>(boards[0]?.id ?? 'chandigarh-bazar');
  const selectedBoard = boards.find((b) => b.id === selectedId) ?? boards[0];

  const [name, setName] = useState(selectedBoard?.name ?? '');
  const [resultTime, setResultTime] = useState(selectedBoard?.resultTime ?? '');
  const [note, setNote] = useState(selectedBoard?.note ?? '');
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!isOpen || !selectedBoard) return;
    setName(selectedBoard.name);
    setResultTime(selectedBoard.resultTime);
    setNote(selectedBoard.note);
  }, [isOpen, selectedBoard]);

  if (!isOpen) return null;

  const handleSelectBoard = (id: string) => {
    setSelectedId(id);
    const b = boards.find((item) => item.id === id);
    if (b) {
      setName(b.name);
      setResultTime(b.resultTime);
      setNote(b.note);
      setSaved(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBoard) return;
    await onSaveBoardMeta(selectedBoard.id, name, resultTime, note);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#1A1E24] border border-white/15 rounded-xl w-full max-w-xl shadow-2xl overflow-hidden text-slate-100">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div>
            <h2 id="admin-drawer-title" className="text-lg font-bold text-white">
              Admin Board Settings
            </h2>
            <p className="text-xs text-slate-400">
              Edit board labels, timings, or notes while keeping visitor counts 100% live and real
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-board-select"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Select Board
              </label>
              <select
                id="admin-board-select"
                value={selectedBoard?.id ?? ''}
                onChange={(e) => handleSelectBoard(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-[#13161A] border border-white/15 rounded-lg text-white focus:outline-none focus:border-[#C8F400]"
              >
                {boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.visitors + b.refreshes} live count)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="admin-board-name"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Board Name
                </label>
                <input
                  id="admin-board-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-[#13161A] border border-white/15 rounded-lg text-white focus:outline-none focus:border-[#C8F400]"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-board-time"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Display Timing
                </label>
                <input
                  id="admin-board-time"
                  type="text"
                  value={resultTime}
                  onChange={(e) => setResultTime(e.target.value)}
                  placeholder="e.g. Live or 02:30 PM"
                  className="w-full h-10 px-3 font-mono text-sm bg-[#13161A] border border-white/15 rounded-lg text-white focus:outline-none focus:border-[#C8F400]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-board-note"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Custom Note (write whatever you want)
              </label>
              <textarea
                id="admin-board-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note shown on this board..."
                className="w-full px-3 py-2 text-sm bg-[#13161A] border border-white/15 rounded-lg text-white focus:outline-none focus:border-[#C8F400]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="text-xs">
                {saved ? (
                  <span className="inline-flex items-center gap-1 text-[#C8F400] font-medium">
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved board settings</span>
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Visitor counts update automatically from real traffic
                  </span>
                )}
              </div>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold bg-[#C8F400] hover:bg-[#d8ff26] text-slate-950 rounded-lg transition-colors"
              >
                Save Board
              </button>
            </div>
          </form>

          <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Reset all server visitor counters back to 0
            </span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-red-300 bg-red-950/50 hover:bg-red-900/60 border border-red-800/50 rounded-lg transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Counters</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs text-slate-300 bg-white/5 hover:bg-white/10 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onResetCounters();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                >
                  Confirm Reset
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

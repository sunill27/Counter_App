import React, { useEffect, useState } from 'react';
import { Search, Pencil, Trash2, Copy, Check, X } from 'lucide-react';
import { NumberEntry, SortMode } from '../types/entry';
import { countWords, formatTimestamp, isValidListNumber } from '../utils/storage';

interface EntryListProps {
  entries: NumberEntry[];
  totalCount: number;
  searchQuery: string;
  onChangeSearch: (query: string) => void;
  sortMode: SortMode;
  onChangeSort: (mode: SortMode) => void;
  activeFilterNumber: number | null;
  onClearFilter: () => void;
  onPrefillComposer: (num: number) => void;
  onUpdateEntry: (id: string, nextNumber: number, nextContent: string) => void;
  onDeleteEntry: (id: string) => void;
  editingEntryId: string | null;
  onSetEditingEntryId: (id: string | null) => void;
}

export function EntryList({
  entries,
  totalCount,
  searchQuery,
  onChangeSearch,
  sortMode,
  onChangeSort,
  activeFilterNumber,
  onClearFilter,
  onPrefillComposer,
  onUpdateEntry,
  onDeleteEntry,
  editingEntryId,
  onSetEditingEntryId,
}: EntryListProps) {
  const [editNumber, setEditNumber] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!editingEntryId) {
      setEditError(null);
      return;
    }
    const target = entries.find((e) => e.id === editingEntryId);
    if (target) {
      setEditNumber(String(target.number));
      setEditContent(target.content);
      setEditError(null);
    }
  }, [editingEntryId, entries]);

  const startEdit = (entry: NumberEntry) => {
    setEditNumber(String(entry.number));
    setEditContent(entry.content);
    setEditError(null);
    onSetEditingEntryId(entry.id);
  };

  const cancelEdit = () => {
    onSetEditingEntryId(null);
    setEditError(null);
  };

  const commitEdit = (id: string) => {
    const parsed = editNumber.trim() === '' ? NaN : Number(editNumber);
    if (!isValidListNumber(parsed)) {
      setEditError('Number must be a whole integer from 1 to 100.');
      return;
    }
    onUpdateEntry(id, parsed, editContent);
    onSetEditingEntryId(null);
    setEditError(null);
  };

  const handleCopy = async (entry: NumberEntry) => {
    const text = entry.content.trim()
      ? `${entry.number}. ${entry.content}`
      : `${entry.number}.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === entry.id ? null : current));
      }, 1500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, id: string) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      commitEdit(id);
    }
  };

  return (
    <section aria-labelledby="list-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Search numbers or written notes..."
            aria-label="Search entries"
            className="w-full h-10 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
          {(
            [
              { id: 'asc', label: '1 → 100' },
              { id: 'desc', label: '100 → 1' },
              { id: 'newest', label: 'Newest' },
              { id: 'oldest', label: 'Oldest' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => onChangeSort(option.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                sortMode === option.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {activeFilterNumber !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-blue-50/70 border border-blue-200 rounded-lg text-sm">
          <span className="text-slate-800">
            Showing entries for number{' '}
            <strong className="font-mono tabular-nums font-semibold">
              #{activeFilterNumber}
            </strong>
          </span>
          <div className="flex items-center gap-4 text-xs font-medium">
            <button
              type="button"
              onClick={() => onPrefillComposer(activeFilterNumber)}
              className="text-blue-700 hover:underline whitespace-nowrap"
            >
              Add another for #{activeFilterNumber}
            </button>
            <button
              type="button"
              onClick={onClearFilter}
              className="text-slate-600 hover:text-slate-900 hover:underline whitespace-nowrap"
            >
              Show all entries
            </button>
          </div>
        </div>
      )}

      {totalCount === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900 mb-1.5">
            Your 1–100 list is empty
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
            Pick any number from 1 to 100 above—or click a number in the 1–100 grid—and write whatever you need.
          </p>
          <button
            type="button"
            onClick={() => onPrefillComposer(1)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            Start with #1
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900 mb-1">
            No matching entries found
          </p>
          <p className="text-xs text-slate-500 mb-4">
            Try a different search term or clear your active filter.
          </p>
          <div className="flex items-center justify-center gap-3">
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Clear search
              </button>
            )}
            {activeFilterNumber !== null && (
              <button
                type="button"
                onClick={onClearFilter}
                className="px-3.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                Show all entries
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {entries.map((entry) => {
            const isEditing = editingEntryId === entry.id;
            const words = countWords(entry.content);
            const wasEdited = entry.updatedAt > entry.createdAt + 1000;

            return (
              <article
                key={entry.id}
                className="group px-5 py-4 transition-colors hover:bg-slate-50/70"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-start">
                      <div className="sm:w-28 shrink-0">
                        <label
                          htmlFor={`edit-num-${entry.id}`}
                          className="block text-xs font-medium text-slate-600 mb-1"
                        >
                          Number
                        </label>
                        <input
                          id={`edit-num-${entry.id}`}
                          type="number"
                          min={1}
                          max={100}
                          step={1}
                          value={editNumber}
                          onChange={(e) => {
                            setEditNumber(e.target.value);
                            if (editError) setEditError(null);
                          }}
                          className="w-full h-9 px-3 font-mono tabular-nums text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label
                          htmlFor={`edit-content-${entry.id}`}
                          className="block text-xs font-medium text-slate-600 mb-1"
                        >
                          Content
                        </label>
                        <textarea
                          id={`edit-content-${entry.id}`}
                          rows={3}
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          onKeyDown={(e) => handleEditKeyDown(e, entry.id)}
                          autoFocus
                          className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg resize-y focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        {editError ? (
                          <span className="text-red-600 font-medium" role="alert">
                            {editError}
                          </span>
                        ) : (
                          <span className="text-slate-400">
                            Esc to cancel · Cmd/Ctrl + Enter to save
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => commitEdit(entry.id)}
                          className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div className="w-14 shrink-0 pt-0.5">
                      <span className="font-mono tabular-nums text-lg font-semibold text-slate-900">
                        {String(entry.number).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      {entry.content.trim() ? (
                        <p className="text-[15px] leading-relaxed text-slate-800 whitespace-pre-wrap break-words">
                          {entry.content}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(entry)}
                          className="text-sm italic text-slate-400 hover:text-slate-600 transition-colors text-left"
                        >
                          No text written yet — click to write
                        </button>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>
                          {wasEdited
                            ? `Edited ${formatTimestamp(entry.updatedAt)}`
                            : `Added ${formatTimestamp(entry.createdAt)}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {words} {words === 1 ? 'word' : 'words'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 sm:opacity-75 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        aria-label={`Edit entry ${entry.number}`}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(entry)}
                        aria-label={`Copy entry ${entry.number}`}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        title="Copy"
                      >
                        {copiedId === entry.id ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={`Delete entry ${entry.number}`}
                        className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

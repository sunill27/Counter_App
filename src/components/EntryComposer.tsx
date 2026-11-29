import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, ArrowRight } from 'lucide-react';
import { isValidListNumber } from '../utils/storage';

interface EntryComposerProps {
  selectedNumberInput: string;
  onChangeNumberInput: (value: string) => void;
  nextUnusedNumber: number | null;
  existingCountForNumber: number;
  onAddEntry: (num: number, content: string) => void;
  onFilterExistingNumber: (num: number) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  numberInputRef: React.RefObject<HTMLInputElement | null>;
}

export function EntryComposer({
  selectedNumberInput,
  onChangeNumberInput,
  nextUnusedNumber,
  existingCountForNumber,
  onAddEntry,
  onFilterExistingNumber,
  textareaRef,
  numberInputRef,
}: EntryComposerProps) {
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const lastSubmittedRef = useRef<number | null>(null);

  const parsedNumber = selectedNumberInput.trim() === '' ? NaN : Number(selectedNumberInput);
  const isNumberValid = isValidListNumber(parsedNumber);

  useEffect(() => {
    if (error && isNumberValid) {
      setError(null);
    }
  }, [error, isNumberValid]);

  const handleStep = (delta: number) => {
    const base = isNumberValid ? parsedNumber : delta > 0 ? 0 : 2;
    const next = Math.min(100, Math.max(1, base + delta));
    onChangeNumberInput(String(next));
    setError(null);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isNumberValid) {
      setError('Enter a whole number between 1 and 100.');
      numberInputRef.current?.focus();
      return;
    }

    onAddEntry(parsedNumber, content);
    lastSubmittedRef.current = parsedNumber;
    setContent('');
    setError(null);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <section
      aria-labelledby="composer-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
        <h2 id="composer-heading" className="text-base font-semibold text-slate-900">
          Add an entry (1–100)
        </h2>
        {nextUnusedNumber !== null && (
          <button
            type="button"
            onClick={() => {
              onChangeNumberInput(String(nextUnusedNumber));
              setError(null);
              textareaRef.current?.focus();
            }}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Use next unused (#{nextUnusedNumber})
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-start">
          <div className="sm:w-44 shrink-0">
            <label
              htmlFor="entry-number-input"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Number (1–100)
            </label>
            <div className="flex items-center border border-slate-300 rounded-lg bg-white focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20 overflow-hidden">
              <button
                type="button"
                aria-label="Decrease number"
                onClick={() => handleStep(-1)}
                disabled={isNumberValid && parsedNumber <= 1}
                className="h-10 w-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors shrink-0"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                ref={numberInputRef}
                id="entry-number-input"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                step={1}
                value={selectedNumberInput}
                onChange={(e) => {
                  onChangeNumberInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="1–100"
                className="w-full h-10 text-center font-mono tabular-nums text-base font-semibold text-slate-900 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="Increase number"
                onClick={() => handleStep(1)}
                disabled={isNumberValid && parsedNumber >= 100}
                className="h-10 w-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <label
              htmlFor="entry-content-input"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Write whatever you want
            </label>
            <textarea
              ref={textareaRef}
              id="entry-content-input"
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Write a note, task, idea, label, or anything for this number..."
              className="w-full min-h-[42px] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 rounded-lg resize-y focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs min-h-[20px] flex items-center">
            {error ? (
              <span className="text-red-600 font-medium" role="alert">
                {error}
              </span>
            ) : isNumberValid && existingCountForNumber > 0 ? (
              <span className="text-slate-600">
                #{parsedNumber} already has {existingCountForNumber}{' '}
                {existingCountForNumber === 1 ? 'entry' : 'entries'} ·{' '}
                <button
                  type="button"
                  onClick={() => onFilterExistingNumber(parsedNumber)}
                  className="text-blue-600 hover:underline font-medium"
                >
                  View #{parsedNumber}
                </button>
              </span>
            ) : (
              <span className="text-slate-500">
                Tip: Press Cmd/Ctrl + Enter to add quickly
              </span>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <span>Add to List</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </section>
  );
}

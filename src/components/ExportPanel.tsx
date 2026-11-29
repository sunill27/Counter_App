import React, { useRef, useState } from 'react';
import { Copy, Check, Download, Upload, Trash2 } from 'lucide-react';
import { NumberEntry } from '../types/entry';
import { formatCsv, formatPlainText, parseImportedJson } from '../utils/storage';

interface ExportPanelProps {
  entries: NumberEntry[];
  listTitle: string;
  onImportEntries: (imported: NumberEntry[], mode: 'replace' | 'merge', nextTitle?: string) => void;
  onClearAll: () => void;
}

export function ExportPanel({
  entries,
  listTitle,
  onImportEntries,
  onClearAll,
}: ExportPanelProps) {
  const [copiedText, setCopiedText] = useState(false);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [importMessage, setImportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCopyPlainText = async () => {
    const text = formatPlainText(entries, listTitle);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const csv = formatCsv(entries);
    triggerDownload(csv, 'index-100-list.csv', 'text/csv;charset=utf-8;');
  };

  const handleDownloadJson = () => {
    const payload = JSON.stringify(
      {
        title: listTitle,
        exportedAt: new Date().toISOString(),
        entries,
      },
      null,
      2
    );
    triggerDownload(payload, 'index-100-backup.json', 'application/json');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { entries: parsedEntries, title } = parseImportedJson(text);
      onImportEntries(parsedEntries, importMode, title);
      setImportMessage({
        type: 'success',
        text: `Imported ${parsedEntries.length} ${parsedEntries.length === 1 ? 'entry' : 'entries'} (${importMode === 'merge' ? 'added to list' : 'replaced list'}).`,
      });
    } catch (err) {
      setImportMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to parse JSON file.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          Export your 1–100 list
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          Copy your numbered entries as plain text or download a portable CSV or JSON backup.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={entries.length === 0}
            onClick={handleCopyPlainText}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-blue-600 rounded-lg transition-colors"
          >
            {copiedText ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedText ? 'Copied to clipboard' : 'Copy Plain Text'}</span>
          </button>

          <button
            type="button"
            disabled={entries.length === 0}
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV</span>
          </button>

          <button
            type="button"
            disabled={entries.length === 0}
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON</span>
          </button>
        </div>

        {entries.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-medium text-slate-500 mb-2">
              Plain-text preview
            </h3>
            <pre className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700 whitespace-pre-wrap max-h-64 overflow-y-auto">
              {formatPlainText(entries, listTitle)}
            </pre>
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          Import from JSON
        </h2>
        <p className="text-sm text-slate-500 mb-4">
          Restore a previously exported backup file containing numbers between 1 and 100.
        </p>

        <div className="flex flex-wrap items-center gap-4 mb-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setImportMode('merge')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                importMode === 'merge'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Merge with current
            </button>
            <button
              type="button"
              onClick={() => setImportMode('replace')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                importMode === 'replace'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Replace current
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
            id="json-import-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Choose JSON File</span>
          </button>
        </div>

        {importMessage && (
          <p
            role="status"
            className={`text-xs font-medium ${
              importMessage.type === 'success' ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {importMessage.text}
          </p>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 mb-1">
              Clear entire list
            </h2>
            <p className="text-sm text-slate-500">
              Remove all {entries.length} {entries.length === 1 ? 'entry' : 'entries'} stored in this browser.
            </p>
          </div>

          {!confirmClear ? (
            <button
              type="button"
              disabled={entries.length === 0}
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 disabled:opacity-40 disabled:hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Entries</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="px-3.5 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Confirm Delete All
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

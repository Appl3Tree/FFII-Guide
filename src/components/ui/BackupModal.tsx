import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Copy, Download, FileUp, RotateCcw, StickyNote, X } from 'lucide-react';
import { useModalDialog } from '../../hooks/useModalDialog';
import {
  MAX_BACKUP_BYTES,
  MAX_NOTES_LENGTH,
  exportBackupJson,
  parseBackupJson,
} from '../../lib/storage';
import type { PersistedGuideState } from '../../types/guide';

const UTF8_ENCODER = new TextEncoder();

function toFriendlyBackupError(raw: string): string {
  if (/exceeds the 1 MB/i.test(raw)) {
    return 'This backup file is over the 1 MB limit.';
  }
  if (/empty/i.test(raw)) {
    return 'The backup file is empty.';
  }
  if (/different guide/i.test(raw)) {
    return 'This backup belongs to a different guide and cannot be loaded here.';
  }
  if (/unsupported save version/i.test(raw)) {
    return 'This guide cannot load that backup. Try a newer backup file.';
  }
  if (/notes exceed/i.test(raw)) {
    return `Notes in this backup are longer than the ${MAX_NOTES_LENGTH.toLocaleString('en-US')}-character limit.`;
  }
  return 'Could not load this backup. Choose an unmodified backup file from this guide.';
}

interface BackupModalProps {
  open: boolean;
  sessionUid: string | null;
  state: PersistedGuideState;
  onClose: () => void;
  onReplaceState: (next: PersistedGuideState) => void;
  onUpdateNotes: (notes: string) => void;
  onResetProgress: () => void;
}

export function BackupModal({
  open,
  sessionUid,
  state,
  onClose,
  onReplaceState,
  onUpdateNotes,
  onResetProgress,
}: BackupModalProps) {
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const activeReaderRef = useRef<FileReader | null>(null);
  const readTokenRef = useRef(0);
  const sessionUidRef = useRef<string | null>(sessionUid);
  sessionUidRef.current = sessionUid;
  const openRef = useRef(open);
  openRef.current = open;
  const prevSessionUidRef = useRef<string | null>(sessionUid);

  function cancelActiveRead() {
    readTokenRef.current += 1;
    const reader = activeReaderRef.current;
    activeReaderRef.current = null;
    if (reader && reader.readyState === FileReader.LOADING) {
      try {
        reader.abort();
      } catch {
        // Ignore abort errors on readers that already settled.
      }
    }
  }

  useModalDialog({
    open,
    containerRef: dialogRef,
    onClose,
  });

  useEffect(() => {
    if (!open) {
      cancelActiveRead();
      return;
    }
    setFeedback(null);
    setConfirmReset(false);
  }, [open]);

  useEffect(() => {
    if (prevSessionUidRef.current !== sessionUid) {
      prevSessionUidRef.current = sessionUid;
      const hadActiveRead = activeReaderRef.current !== null;
      cancelActiveRead();
      if (hadActiveRead && openRef.current) {
        setFeedback({
          kind: 'err',
          text: 'Backup restore cancelled because the active account session changed. Please retry.',
        });
      }
    }
  }, [sessionUid]);

  useEffect(() => {
    return () => {
      cancelActiveRead();
    };
  }, []);

  if (!open) return null;

  const checkedCount = Object.values(state.checked).filter(Boolean).length;
  const hasImportText = /\S/.test(importText);

  function handleDownload() {
    try {
      const json = exportBackupJson(state);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ff2-wild-rose-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setFeedback({ kind: 'ok', text: 'Backup file downloaded.' });
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof Error && err.message.includes('1 MB backup limit')
          ? 'This backup is over 1 MB. Shorten your notes and try again.'
          : 'Could not save the backup file.',
      });
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(exportBackupJson(state));
      setFeedback({ kind: 'ok', text: 'Backup text copied to clipboard.' });
    } catch {
      setFeedback({
        kind: 'err',
        text: 'Clipboard copying is unavailable here. Use Save Backup File instead.',
      });
    }
  }

  function applyBackup(raw: string) {
    const parsed = parseBackupJson(raw);
    if (!parsed.ok) {
      setFeedback({ kind: 'err', text: toFriendlyBackupError(parsed.error) });
      return;
    }
    onReplaceState(parsed.state);
    setImportText('');
    setFeedback({
      kind: 'ok',
      text: `Restored backup with ${Object.values(parsed.state.checked).filter(Boolean).length} checked entries.`,
    });
  }

  function handleImportTextChange(e: ChangeEvent<HTMLTextAreaElement>) {
    const nextValue = e.target.value;
    if (
      nextValue.length > MAX_BACKUP_BYTES ||
      (nextValue.length * 3 > MAX_BACKUP_BYTES &&
        UTF8_ENCODER.encode(nextValue).byteLength > MAX_BACKUP_BYTES)
    ) {
      setFeedback({ kind: 'err', text: 'This backup file exceeds the 1 MB maximum size.' });
      return;
    }
    setImportText(nextValue);
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    cancelActiveRead();
    if (file.size > MAX_BACKUP_BYTES) {
      setFeedback({ kind: 'err', text: 'This backup file exceeds the 1 MB maximum size.' });
      e.target.value = '';
      return;
    }
    const token = readTokenRef.current;
    const startedUid = sessionUidRef.current;
    const reader = new FileReader();
    activeReaderRef.current = reader;

    reader.onload = () => {
      if (activeReaderRef.current === reader) {
        activeReaderRef.current = null;
      }
      if (!openRef.current || readTokenRef.current !== token) {
        return;
      }
      if (sessionUidRef.current !== startedUid) {
        setFeedback({
          kind: 'err',
          text: 'Backup restore cancelled because the active account session changed. Please retry.',
        });
        return;
      }
      if (typeof reader.result === 'string') {
        applyBackup(reader.result);
      }
    };
    reader.onerror = () => {
      if (activeReaderRef.current === reader) {
        activeReaderRef.current = null;
      }
      if (!openRef.current || readTokenRef.current !== token) {
        return;
      }
      setFeedback({ kind: 'err', text: 'Could not read the selected backup file.' });
    };
    reader.onabort = () => {
      if (activeReaderRef.current === reader) {
        activeReaderRef.current = null;
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div
      className="ff2-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Backup, Restore, and Rebel Notes"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="ff2-window flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden"
      >
        <div className="ff2-window-header flex items-center justify-between px-4 py-3">
          <h2 className="font-display text-base font-bold text-white">
            Save Backup &amp; Personal Notes
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ff2-rail-btn px-2 py-1"
            aria-label="Close backup modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5 text-sm">
          {/* Export */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink">Save Progress Backup</h3>
              <span className="font-mono text-xs text-ink-muted">{checkedCount} items checked</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleDownload} className="ff2-btn ff2-btn-primary">
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Save Backup File</span>
              </button>
              <button type="button" onClick={handleCopy} className="ff2-btn">
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Backup Text</span>
              </button>
            </div>
          </section>

          {/* Import */}
          <section className="space-y-2 border-t ff2-divider pt-4">
            <h3 className="font-display text-sm font-bold text-ink">Load Backup</h3>
            <div className="flex flex-wrap items-center gap-2">
              <label className="ff2-btn cursor-pointer">
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>Load Backup File</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <textarea
              rows={3}
              value={importText}
              onChange={handleImportTextChange}
              placeholder="Or paste saved backup text here..."
              className="ff2-input font-mono text-xs"
              aria-label="Paste saved backup text"
            />
            <button
              type="button"
              disabled={!hasImportText}
              onClick={() => applyBackup(importText)}
              className="ff2-btn ff2-btn-garnet"
            >
              Restore Pasted Backup
            </button>
          </section>

          {/* Rebel Notes */}
          <section className="space-y-2 border-t ff2-divider pt-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ff2-notes"
                className="flex items-center gap-1.5 font-display text-sm font-bold text-ink"
              >
                <StickyNote className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Party &amp; Run Notes</span>
              </label>
              <span className="font-mono text-xs text-ink-muted">
                {state.notes.length} / {MAX_NOTES_LENGTH}
              </span>
            </div>
            <textarea
              id="ff2-notes"
              rows={4}
              maxLength={MAX_NOTES_LENGTH}
              value={state.notes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder="Write down where you left off or what you want to do next…"
              className="ff2-input text-xs"
            />
          </section>

          {/* Reset */}
          <section className="space-y-2 border-t ff2-divider pt-4">
            <h3 className="font-display text-sm font-bold text-red-700 dark:text-red-300">
              Reset Checklist
            </h3>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="ff2-btn text-red-700 dark:text-red-300"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear All Checked Progress...</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-red-600/50 bg-red-600/10 p-3">
                <p className="w-full text-xs font-medium text-ink">
                  This clears every checked walkthrough stop, chest sweep, monster, magic tome, key term, and trophy. Preferences and notes stay intact.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setFeedback({ kind: 'ok', text: 'Checklist progress cleared.' });
                  }}
                  className="ff2-btn ff2-btn-danger text-xs"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="ff2-btn text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>

          {feedback && (
            <p
              role={feedback.kind === 'err' ? 'alert' : 'status'}
              className={`rounded-md border px-3 py-2 text-xs font-medium ${
                feedback.kind === 'err'
                  ? 'border-red-600/50 bg-red-600/15 text-red-900 dark:text-red-200'
                  : 'border-emerald-600/50 bg-emerald-600/15 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

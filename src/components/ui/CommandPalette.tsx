import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useModalDialog } from '../../hooks/useModalDialog';
import { searchGuide } from '../../lib/search';
import type { SearchResultItem } from '../../types/guide';

interface CommandPaletteProps {
  open: boolean;
  spoilerSafe: boolean;
  onClose: () => void;
  onSelect: (item: SearchResultItem) => void;
}

export function CommandPalette({
  open,
  spoilerSafe,
  onClose,
  onSelect,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const listboxId = useId();

  const results = useMemo(
    () => searchGuide(deferredQuery, spoilerSafe, 24),
    [deferredQuery, spoilerSafe],
  );

  const safeIndex = results.length === 0 ? -1 : Math.min(selectedIndex, results.length - 1);
  const activeOptionId = safeIndex >= 0 ? `${listboxId}-opt-${safeIndex}` : undefined;

  useModalDialog({
    open,
    containerRef: dialogRef,
    onClose,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [deferredQuery]);

  useEffect(() => {
    if (!open || safeIndex < 0) return;
    optionRefs.current[safeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, safeIndex, results.length]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          results.length === 0 ? 0 : (prev - 1 + results.length) % results.length,
        );
      } else if (e.key === 'Enter' && safeIndex >= 0 && results[safeIndex]) {
        e.preventDefault();
        onSelect(results[safeIndex]);
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, safeIndex, onClose, onSelect]);

  if (!open) return null;

  return (
    <div
      className="ff2-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global guide search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="ff2-window flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden"
      >
        <div className="ff2-window-header flex items-center gap-2.5 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeOptionId}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 20 stops, 128 monsters, 40 tomes, 15 key terms, 234 chests, or Blood Sword..."
            className="w-full rounded bg-transparent px-1.5 py-0.5 text-sm text-white placeholder:text-rose-100/75 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Search Final Fantasy II guide"
          />
          <button
            type="button"
            onClick={onClose}
            className="ff2-rail-btn px-2 py-1"
            aria-label="Close search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b ff2-divider px-4 py-2 text-xs text-ink-muted">
          <span>
            {deferredQuery.trim()
              ? `${results.length} matching entries`
              : 'Quick jumps across Walkthrough, Bestiary, Magic, Chests, Key Terms & Trophies'}
          </span>
          <span className="hidden font-mono sm:inline">↑↓ Navigate · Enter Jump · Esc Close</span>
        </div>

        <div className="overflow-y-auto p-2">
          {results.length === 0 ? (
            <div
              id={listboxId}
              role="listbox"
              aria-label="Search results"
              className="px-4 py-10 text-center text-sm text-ink-muted"
            >
              No guide entries matched &ldquo;{deferredQuery}&rdquo;. Try a monster like{' '}
              <span className="font-mono">#124</span>, a keyword like{' '}
              <span className="font-mono">Cyclone</span>, or gear like{' '}
              <span className="font-mono">Blood Sword</span>.
            </div>
          ) : (
            <ul id={listboxId} className="space-y-1" role="listbox" aria-label="Search results">
              {results.map((item, idx) => {
                const active = idx === safeIndex;
                return (
                  <li
                    key={`${item.category}-${item.id}`}
                    id={`${listboxId}-opt-${idx}`}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-amber-700 bg-amber-500/15 dark:border-amber-300 dark:bg-amber-400/20'
                        : 'border-transparent hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-rose-950/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-ink-secondary dark:bg-amber-300/20 dark:text-amber-200">
                          {item.category}
                        </span>
                        <span className="truncate text-sm font-semibold text-ink">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-ink-muted">{item.subtitle}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

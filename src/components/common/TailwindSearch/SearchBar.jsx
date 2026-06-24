import React, { useEffect, useRef, useState } from 'react';
import { useDebounce } from '../../../hooks/useDebounce';

/**
 * Tailwind-styled SearchBar with Autocomplete dropdown.
 * Props:
 * - items: array of objects to search (expects fields: factor, action, current_value, ideal_value, estimated_score_gain)
 * - onSelect(item): callback when user selects suggestion
 * - placeholder: string
 */
export default function SearchBar({ items = [], onSelect = () => {}, placeholder = 'Search factors or actions', onQueryChange = () => {} }) {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 220);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [suggestions, setSuggestions] = useState([]);
  const rootRef = useRef(null);

  useEffect(() => {
    const q = String(debounced || '').trim().toLowerCase();
    if (!q) {
      setSuggestions(items.slice(0, 6));
      setOpen(false);
      setActiveIdx(-1);
      onQueryChange('');
      return;
    }

    const filtered = items.filter((f) => {
      return (
        (f.factor && f.factor.toLowerCase().includes(q)) ||
        (f.action && f.action.toLowerCase().includes(q)) ||
        String(f.current_value || '').toLowerCase().includes(q) ||
        String(f.ideal_value || '').toLowerCase().includes(q)
      );
    });

    setSuggestions(filtered.slice(0, 8));
    setOpen(filtered.length > 0);
    setActiveIdx(-1);
    onQueryChange(debounced);
  }, [debounced, items]);

  useEffect(() => {
    function onDocClick(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  function handleKeyDown(e) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      if (activeIdx >= 0 && suggestions[activeIdx]) {
        const sel = suggestions[activeIdx];
        setQuery('');
        setOpen(false);
        onSelect(sel);
      } else if (suggestions.length === 1) {
        onSelect(suggestions[0]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIdx(-1);
    }
  }

  return (
    <div ref={rootRef} className="relative w-full max-w-3xl">
      <div className="flex items-center gap-3">
        <input
          aria-label="Search factors"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (suggestions.length) setOpen(true); }}
          placeholder={placeholder}
          className="flex-1 px-4 py-3 rounded-lg border border-gray-200 bg-white/60 backdrop-blur-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <button
          type="button"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold shadow hover:bg-blue-700 focus:ring-2 focus:ring-blue-400"
          onClick={() => {
            // if only one suggestion, select it, else open dropdown
            if (suggestions.length === 1) {
              onSelect(suggestions[0]);
              setQuery('');
              setOpen(false);
            } else {
              setOpen((v) => !v);
            }
          }}
          aria-expanded={open}
        >
          Search
        </button>

        <button
          type="button"
          className="ml-1 inline-flex items-center px-3 py-2 border border-gray-200 rounded-lg text-gray-600 hover:text-gray-800"
          onClick={() => { setQuery(''); setOpen(false); }}
          aria-label="Clear search"
        >
          ✕
        </button>
      </div>

      {open && suggestions.length > 0 && (
        <ul role="listbox" aria-label="Search suggestions" className="absolute z-40 left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-100 divide-y divide-gray-100 overflow-hidden">
          {suggestions.map((s, idx) => (
            <li
              key={s.factor + idx}
              role="option"
              aria-selected={idx === activeIdx}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(-1)}
              onClick={() => { onSelect(s); setQuery(''); setOpen(false); }}
              className={`flex items-center justify-between gap-4 px-4 py-3 cursor-pointer hover:bg-gray-50 ${idx === activeIdx ? 'bg-gray-50' : ''}`}
            >
              <div>
                <div className="font-semibold text-gray-800">{s.factor}</div>
                <div className="text-sm text-gray-500">{s.action}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-green-600 font-bold">+{s.estimated_score_gain} pts</div>
                <div className="text-xs text-gray-400">{s.current_value}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

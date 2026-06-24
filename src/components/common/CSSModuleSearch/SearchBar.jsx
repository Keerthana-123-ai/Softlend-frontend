import React, { useEffect, useRef, useState } from 'react';
import styles from './SearchBar.module.css';
import { useDebounce } from '../../../hooks/useDebounce';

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
    <div ref={rootRef} className={styles.root}>
      <div className={styles.row}>
        <input
          aria-label="Search factors"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (suggestions.length) setOpen(true); }}
          placeholder={placeholder}
          className={styles.input}
        />

        <button
          type="button"
          className={styles.searchButton}
          onClick={() => {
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
          className={styles.clearButton}
          onClick={() => { setQuery(''); setOpen(false); onQueryChange(''); }}
          aria-label="Clear search"
        >
          ✕
        </button>
      </div>

      {open && suggestions.length > 0 && (
        <ul role="listbox" aria-label="Search suggestions" className={styles.dropdown}>
          {suggestions.map((s, idx) => (
            <li
              key={s.factor + idx}
              role="option"
              aria-selected={idx === activeIdx}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(-1)}
              onClick={() => { onSelect(s); setQuery(''); setOpen(false); }}
              className={`${styles.item} ${idx === activeIdx ? styles.active : ''}`}
            >
              <div>
                <div className={styles.title}>{s.factor}</div>
                <div className={styles.subtitle}>{s.action}</div>
              </div>
              <div className={styles.meta}>+{s.estimated_score_gain} pts</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

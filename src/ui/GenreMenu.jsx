import { useEffect, useRef, useState } from 'react';
import { GENRES } from '../api/genres.js';

const COLS = 3;

export function GenreMenu({ current, onPick, onClose }) {
  const initialIdx = Math.max(0, GENRES.findIndex((g) => g.api === current));
  const [focusIdx, setFocusIdx] = useState(initialIdx === -1 ? 0 : initialIdx);
  const cardRefs = useRef([]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }

      const n = GENRES.length;

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setFocusIdx((i) => Math.min(n - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setFocusIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setFocusIdx((i) => Math.min(n - 1, i + COLS));
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setFocusIdx((i) => Math.max(0, i - COLS));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const g = GENRES[focusIdx];
        if (g) { onPick(g.api); onClose(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusIdx, onClose, onPick]);

  // Keep the focused card in view when navigating with arrows.
  useEffect(() => {
    cardRefs.current[focusIdx]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [focusIdx]);

  return (
    <div className="tome-backdrop" onClick={onClose}>
      <div className="atlas" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="tome-close" onClick={onClose} aria-label="Close">×</button>

        <span className="tome-corner tl">✦</span>
        <span className="tome-corner tr">✦</span>
        <span className="tome-corner bl">✦</span>
        <span className="tome-corner br">✦</span>

        <header className="atlas-header">
          <p className="atlas-eyebrow">— the globe spins —</p>
          <h2 className="atlas-title">Choose a Subject</h2>
          <div className="tome-divider" aria-hidden="true"><span>✦</span></div>
        </header>

        <ul className="atlas-grid" role="listbox" aria-label="Genres">
          {GENRES.map((g, i) => {
            const selected = g.api === current;
            const focused = i === focusIdx;
            return (
              <li key={g.api} role="option" aria-selected={selected}>
                <button
                  ref={(el) => (cardRefs.current[i] = el)}
                  className={`atlas-card ${selected ? 'is-selected' : ''} ${focused ? 'is-focused' : ''}`}
                  onClick={() => { onPick(g.api); onClose(); }}
                  onMouseEnter={() => setFocusIdx(i)}
                >
                  <span className="atlas-card-name">{g.display}</span>
                  {selected && <span className="atlas-card-marker" aria-hidden="true">❦</span>}
                </button>
              </li>
            );
          })}
        </ul>

        <p className="atlas-footer">
          <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> navigate · <kbd>Enter</kbd> choose · <kbd>Esc</kbd> close
        </p>
      </div>
    </div>
  );
}

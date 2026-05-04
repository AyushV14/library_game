import { useEffect, useState } from 'react';

export function QuitConfirm({ onStay, onLeave }) {
  // 0 = Stay (default), 1 = Leave
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { onStay(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setFocusIdx(0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setFocusIdx(1);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        setFocusIdx((i) => (i + 1) % 2);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (focusIdx === 0) onStay();
        else onLeave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusIdx, onStay, onLeave]);

  return (
    <div className="tome-backdrop" onClick={onStay}>
      <div className="quit-card" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-modal="true">
        <span className="tome-corner tl">❦</span>
        <span className="tome-corner tr">❦</span>
        <span className="tome-corner bl">❦</span>
        <span className="tome-corner br">❦</span>

        <p className="atlas-eyebrow">— pause a moment —</p>
        <h2 className="atlas-title quit-title">Leave the Library?</h2>
        <div className="tome-divider" aria-hidden="true"><span>❦</span></div>

        <p className="quit-body">
          Your reading list and chosen subject are kept safely.
          You may return whenever you wish.
        </p>

        <div className="quit-actions">
          <button
            className={`tome-btn tome-btn--primary ${focusIdx === 0 ? 'is-focused' : ''}`}
            onClick={onStay}
            onMouseEnter={() => setFocusIdx(0)}
          >
            Stay
          </button>
          <button
            className={`tome-btn quit-btn-leave ${focusIdx === 1 ? 'is-focused' : ''}`}
            onClick={onLeave}
            onMouseEnter={() => setFocusIdx(1)}
          >
            Leave
          </button>
        </div>

        <p className="quit-hint">
          <kbd>←</kbd><kbd>→</kbd> · <kbd>Enter</kbd> · <kbd>Esc</kbd> stays
        </p>
      </div>
    </div>
  );
}

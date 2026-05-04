import { useEffect, useState } from 'react';

export function MainMenu({ onStart, onInstructions, onQuit }) {
  const [focusIdx, setFocusIdx] = useState(0);

  const items = [
    { glyph: '❦', label: 'Start Reading', action: onStart, primary: true },
    { glyph: '✦', label: 'How to Read',  action: onInstructions },
    { glyph: '↩', label: 'Put It Down',  action: onQuit, ghost: true },
  ];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        setFocusIdx((i) => (i + 1) % items.length);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setFocusIdx((i) => (i - 1 + items.length) % items.length);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        items[focusIdx]?.action?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusIdx, items]);

  return (
    <div className="main-menu" role="dialog" aria-modal="true">
      <div className="main-menu-vignette" aria-hidden="true" />
      <div className="main-menu-flicker" aria-hidden="true" />

      <div className="main-menu-content">
        <span className="main-menu-ornament" aria-hidden="true">✦  ❦  ✦</span>

        <h1 className="main-menu-title">
          <span className="main-menu-title-the">The</span>
          <span className="main-menu-title-name">Ashan Library</span>
        </h1>

        <p className="main-menu-subtitle">
          a place to wander among books
        </p>

        <div className="main-menu-divider" aria-hidden="true">
          <span>❦</span>
        </div>

        <nav className="main-menu-buttons" role="menu">
          {items.map((item, i) => {
            const focused = i === focusIdx;
            const classes = [
              'menu-btn',
              item.primary ? 'menu-btn--primary' : '',
              item.ghost ? 'menu-btn--ghost' : '',
              focused ? 'is-focused' : '',
            ].filter(Boolean).join(' ');
            return (
              <button
                key={item.label}
                role="menuitem"
                className={classes}
                onClick={item.action}
                onMouseEnter={() => setFocusIdx(i)}
              >
                <span className="menu-btn-glyph">{item.glyph}</span>
                <span className="menu-btn-label">{item.label}</span>
                {item.ghost && focused && (
                  <span className="menu-btn-flavor">
                    — the door is always open, return when you wish.
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <p className="main-menu-hint">
          <kbd>↑</kbd><kbd>↓</kbd> navigate · <kbd>Enter</kbd> choose
        </p>
      </div>
    </div>
  );
}

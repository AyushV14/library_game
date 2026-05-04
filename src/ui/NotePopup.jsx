import { useEffect } from 'react';

// ─── EDIT THE NOTE HERE ──────────────────────────────────────────────
// Each entry becomes its own paragraph in the letter. Empty strings
// produce a blank line. Keep the lines fairly short — handwritten copy
// reads better when the rhythm is gentle.
const NOTE_LINES = [
  'Sneha,',
  '',
  'happy birthday, babydoll.',
  'a small gift from my side — tried building your library game,',
  'named it ashan library, ofc.',
  '',
  'just wanted to say thank you for always being there for me.',
  'means more than i can really put down on a page.',
  '',
  'if anything breaks in here, that\'s also part of the gift, hehe.',
];

const SIGNATURE_INTRO = 'with love';
const SIGNATURE_NAME = 'Ayushvik';
// ─────────────────────────────────────────────────────────────────────

export function NotePopup({ onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="note-backdrop" onClick={onClose}>
      <div
        className="note"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button className="note-close" onClick={onClose} aria-label="Close">×</button>

        <div className="note-seal" aria-hidden="true">
          <span className="note-seal-glyph">❦</span>
        </div>

        <p className="note-eyebrow">— a folded letter, kept for you —</p>

        <h2 className="note-title">A Note</h2>

        <div className="note-body">
          {NOTE_LINES.map((line, i) =>
            line === '' ? (
              <span key={i} className="note-break" />
            ) : (
              <p key={i} className="note-line">{line}</p>
            )
          )}

          <p className="note-signature">{SIGNATURE_INTRO},</p>
          <p className="note-signature note-signature--name">{SIGNATURE_NAME}</p>
        </div>

        <p className="note-hint">
          press <kbd>Esc</kbd> or click anywhere outside to fold it back up
        </p>
      </div>
    </div>
  );
}

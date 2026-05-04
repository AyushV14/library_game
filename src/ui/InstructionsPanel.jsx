import { useEffect, useState } from 'react';
import { GameMapPreview } from './GameMapPreview.jsx';
import { INTERACTION_ZONES } from '../game/interactionZones.js';

const bookshelves = INTERACTION_ZONES.filter((z) => z.id.startsWith('bookshelf-'));
const globe = INTERACTION_ZONES.find((z) => z.id === 'globe');
const wishlist = INTERACTION_ZONES.find((z) => z.id === 'wishlist-table');
const reading = INTERACTION_ZONES.find((z) => z.id === 'reading-table');
const chest = INTERACTION_ZONES.find((z) => z.id === 'chest');

const PAGES = [
  {
    eyebrow: '— before you wander —',
    title: 'Welcome',
    body: (
      <>
        <p>
          You've stepped into a small library kept by no one in particular.
          The shelves are arranged, the lamps are lit, and the books inside
          are real — pulled from the catalog of the <em>Open Library</em>.
        </p>
        <p>
          Walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the
          arrow keys. Press <kbd>E</kbd> when standing near something to
          interact with it. Press <kbd>Esc</kbd> to close any window.
        </p>
      </>
    ),
    highlights: [],
  },
  {
    eyebrow: '— look for the glow —',
    title: 'A Note for You',
    body: (
      <>
        <p>
          Before anything else — there is a small chest at the top of the
          room with a floating mark above it. That mark is a gentle nudge:
          something has been left there especially for you.
        </p>
        <p>
          Walk over and press <kbd>E</kbd> to read it. Once you've opened it,
          the glow rests; the note itself stays in the chest if you ever
          wish to read it again.
        </p>
      </>
    ),
    highlights: chest ? [chest] : [],
  },
  {
    eyebrow: '— the shelves —',
    title: 'Browse the Books',
    body: (
      <>
        <p>
          Six bookcases line the walls. Stand in front of any one and press
          <kbd>E</kbd>. The librarian will hand you a random volume from the
          subject currently set on the globe.
        </p>
        <p>
          On the page that opens you can browse alternate covers, save the
          book to your reading list, or follow a link to <em>Amazon</em> if
          you'd like to own it.
        </p>
      </>
    ),
    highlights: bookshelves,
  },
  {
    eyebrow: '— the globe —',
    title: 'Choose a Subject',
    body: (
      <>
        <p>
          The globe in the lower hall is how you change <em>what</em> the
          shelves serve up. Stand by it, press <kbd>E</kbd>, and an atlas of
          subjects opens.
        </p>
        <p>
          Steer it with the arrow keys, confirm with <kbd>Enter</kbd>. Your
          choice persists between visits.
        </p>
      </>
    ),
    highlights: globe ? [globe] : [],
  },
  {
    eyebrow: '— the long desk —',
    title: 'Set Aside for Later',
    body: (
      <>
        <p>
          Found something worth remembering? Tap <em>set aside</em> on a book
          to add it to your reading list.
        </p>
        <p>
          The list itself lives at the long desk in the middle of the room —
          step into the alcove and press <kbd>E</kbd> to see everything you've
          kept. Books stay saved between visits.
        </p>
      </>
    ),
    highlights: wishlist ? [wishlist] : [],
  },
  {
    eyebrow: '— the reading table —',
    title: 'Search the Catalog',
    body: (
      <>
        <p>
          If you have something specific in mind, sit at the reading table at
          the far corner and press <kbd>E</kbd>. Type a title, an author, a
          theme — the librarian returns ten matching volumes.
        </p>
        <p>
          Click <em>Examine</em> on any result to open the full book page,
          where you can save or buy it the same as anywhere else.
        </p>
      </>
    ),
    highlights: reading ? [reading] : [],
  },
];

export function InstructionsPanel({ onBack, onStart, inGame = false }) {
  const [page, setPage] = useState(0);
  const total = PAGES.length;
  const isLast = page === total - 1;
  const isFirst = page === 0;
  const current = PAGES[page];

  // In-game context reuses the same panel but the final CTA returns the
  // player to the library instead of (re-)starting the game.
  const finishLabel = inGame ? 'Back to the Library' : 'Begin Reading →';
  const handleFinish = inGame ? onBack : onStart;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onBack();
      else if (e.key === 'ArrowRight') setPage((p) => Math.min(total - 1, p + 1));
      else if (e.key === 'ArrowLeft') setPage((p) => Math.max(0, p - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack, total]);

  return (
    <div className="tome-backdrop" onClick={onBack}>
      <div
        className="instructions"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button className="tome-close" onClick={onBack} aria-label="Back to menu">×</button>

        <span className="tome-corner tl">❦</span>
        <span className="tome-corner tr">❦</span>
        <span className="tome-corner bl">❦</span>
        <span className="tome-corner br">❦</span>

        <div className="instructions-grid">
          <section className="instructions-text">
            <p className="atlas-eyebrow">{current.eyebrow}</p>
            <h2 className="atlas-title instructions-title">{current.title}</h2>
            <div className="tome-divider" aria-hidden="true"><span>❦</span></div>
            <div className="instructions-body">{current.body}</div>
          </section>

          <aside className="instructions-map">
            <GameMapPreview highlights={current.highlights} scale={0.55} />
            <p className="instructions-map-caption">
              {current.highlights.length > 0
                ? `${current.highlights.length === 1 ? 'glowing ring shows' : 'glowing rings show'} where to stand`
                : 'the library at a glance'}
            </p>
          </aside>
        </div>

        <footer className="instructions-footer">
          <div className="instructions-pagination" role="tablist">
            {PAGES.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === page}
                className={`instructions-dot ${i === page ? 'is-active' : ''}`}
                onClick={() => setPage(i)}
                aria-label={`Page ${i + 1}`}
              />
            ))}
          </div>

          <div className="instructions-nav">
            <button
              className="tome-btn"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={isFirst}
            >
              ← Back
            </button>
            {isLast ? (
              <button className="tome-btn tome-btn--primary" onClick={handleFinish}>
                {finishLabel}
              </button>
            ) : (
              <button
                className="tome-btn tome-btn--primary"
                onClick={() => setPage((p) => Math.min(total - 1, p + 1))}
              >
                Next →
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

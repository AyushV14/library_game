import { useEffect, useState, useCallback } from 'react';
import { fetchRandomBook, amazonUrl } from '../api/openLibrary.js';
import { addToWishlist, isInWishlist } from './wishlist.js';

export function BookPopup({ genre, initialBook, onClose }) {
  const [book, setBook] = useState(initialBook ?? null);
  const [loading, setLoading] = useState(!initialBook);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(initialBook ? isInWishlist(initialBook.workId) : false);
  const [coverIdx, setCoverIdx] = useState(0);

  const loadBook = useCallback(async () => {
    if (!genre) return;
    setLoading(true);
    setError(null);
    setSaved(false);
    setCoverIdx(0);
    try {
      const b = await fetchRandomBook(genre);
      setBook(b);
      setSaved(isInWishlist(b.workId));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [genre]);

  useEffect(() => {
    // Skip the initial random fetch when a specific book was passed in
    // (e.g. from the search panel).
    if (!initialBook) loadBook();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleSave() {
    if (!book) return;
    addToWishlist(book);
    setSaved(true);
  }

  const synopsisText = book?.synopsis
    ? (book.synopsis.length > 540 ? book.synopsis.slice(0, 540).trimEnd() + '…' : book.synopsis)
    : null;

  return (
    <div className="tome-backdrop" onClick={onClose}>
      <div className="tome" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="tome-close" onClick={onClose} aria-label="Close">×</button>

        <span className="tome-corner tl">❦</span>
        <span className="tome-corner tr">❦</span>
        <span className="tome-corner bl">❦</span>
        <span className="tome-corner br">❦</span>

        {loading && (
          <div className="tome-state">
            <div className="tome-spinner" aria-hidden="true">
              <span>❦</span>
            </div>
            <p>Drawing a volume from the shelf…</p>
          </div>
        )}

        {error && !loading && (
          <div className="tome-state">
            <p className="tome-state-error">The librarian shakes her head.</p>
            <p className="tome-state-detail">{error}</p>
            <button className="tome-btn" onClick={loadBook}>Try another</button>
          </div>
        )}

        {book && !loading && !error && (
          <>
            <aside className="tome-page tome-page--left">
              <div className="tome-cover">
                {book.covers?.[coverIdx] ? (
                  <img
                    key={coverIdx}
                    src={book.covers[coverIdx]}
                    alt={`Cover of ${book.title}`}
                  />
                ) : (
                  <div className="tome-cover-fallback">
                    <span className="tome-cover-fallback-glyph">❦</span>
                    <span className="tome-cover-fallback-text">No cover</span>
                  </div>
                )}
              </div>

              {book.covers && book.covers.length > 1 && (
                <div className="tome-cover-strip" role="tablist" aria-label="Alternate covers">
                  {book.covers.map((url, i) => (
                    <button
                      key={url}
                      role="tab"
                      aria-selected={i === coverIdx}
                      className={`tome-cover-thumb ${i === coverIdx ? 'is-active' : ''}`}
                      onClick={() => setCoverIdx(i)}
                    >
                      <img src={url} alt={`Edition ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              {genre && <div className="tome-stamp">— {genre} —</div>}
            </aside>

            <section className="tome-page tome-page--right">
              <h2 className="tome-title" title={book.title}>{book.title}</h2>
              <p className="tome-author" title={book.author}><span>by</span> {book.author}</p>

              <div className="tome-divider" aria-hidden="true">
                <span>❦</span>
              </div>

              <p className="tome-synopsis">
                {synopsisText
                  ? <><span className="tome-dropcap">{synopsisText.charAt(0)}</span>{synopsisText.slice(1)}</>
                  : <em className="tome-no-synopsis">The pages here bear no description — perhaps it is best discovered firsthand.</em>}
              </p>

              <div className="tome-actions">
                <a className="tome-btn tome-btn--primary"
                   href={amazonUrl(book.isbn, book.title)}
                   target="_blank" rel="noopener noreferrer">
                  Procure on Amazon
                </a>
                <button className={`tome-btn ${saved ? 'is-saved' : ''}`} onClick={handleSave} disabled={saved}>
                  {saved ? '♥  Set aside' : '♡  Set aside'}
                </button>
                {genre && (
                  <button className="tome-btn" onClick={loadBook}>
                    Another tome
                  </button>
                )}
              </div>
            </section>
          </>
        )}
      </div>

      <p className="tome-hint">press <kbd>Esc</kbd> to close</p>
    </div>
  );
}

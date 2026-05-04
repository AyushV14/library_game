import { useEffect, useState, useRef, useCallback } from 'react';
import { searchBooks, fetchBookByWorkKey } from '../api/openLibrary.js';

export function SearchPanel({ onPickBook, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [pickingId, setPickingId] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = useCallback(async (e) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const r = await searchBooks(q);
      setResults(r);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const pick = useCallback(async (result) => {
    setPickingId(result.workId);
    try {
      const enriched = await fetchBookByWorkKey(result.workId, result);
      onPickBook(enriched);
    } catch {
      onPickBook(result); // fall through to whatever we have
    } finally {
      setPickingId(null);
    }
  }, [onPickBook]);

  const showResults = results.length > 0;
  const showEmpty = hasSearched && !loading && results.length === 0 && !error;
  const showInitial = !hasSearched && !loading;

  return (
    <div className="tome-backdrop" onClick={onClose}>
      <div className="quill" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="tome-close" onClick={onClose} aria-label="Close">×</button>

        <span className="tome-corner tl">❦</span>
        <span className="tome-corner tr">❦</span>
        <span className="tome-corner bl">❦</span>
        <span className="tome-corner br">❦</span>

        <header className="ledger-header">
          <p className="atlas-eyebrow">— at the reading table —</p>
          <h2 className="atlas-title">Search the Library</h2>
          <div className="tome-divider" aria-hidden="true"><span>❦</span></div>
        </header>

        <form className="quill-form" onSubmit={submit}>
          <span className="quill-glyph" aria-hidden="true">✒</span>
          <input
            ref={inputRef}
            type="text"
            className="quill-input"
            placeholder="title, author, or theme…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
            spellCheck="false"
            autoComplete="off"
          />
          <button
            type="submit"
            className="tome-btn tome-btn--primary quill-submit"
            disabled={loading || !query.trim()}
          >
            {loading ? 'Searching…' : 'Inquire'}
          </button>
        </form>

        {error && (
          <p className="quill-message quill-error">
            The catalog returns nothing — {error}
          </p>
        )}

        {showEmpty && (
          <p className="quill-message">No volumes match that inquiry.</p>
        )}

        {showInitial && (
          <div className="quill-hint">
            <span className="ledger-empty-glyph" aria-hidden="true">✦</span>
            <p>Begin with a title, author, or theme.</p>
            <p className="quill-hint-detail">
              Press <kbd>Enter</kbd> to inquire — the librarian will return ten volumes.
            </p>
          </div>
        )}

        {showResults && (
          <ul className="ledger-list">
            {results.map((r) => (
              <li key={r.workId} className="ledger-row">
                <div className="ledger-cover">
                  {r.coverUrl
                    ? <img src={r.coverUrl} alt="" />
                    : <span className="ledger-cover-fallback">❦</span>}
                </div>
                <div className="ledger-info">
                  <h3 className="ledger-title" title={r.title}>{r.title}</h3>
                  <p className="ledger-author" title={r.author}>
                    by {r.author}{r.year ? ` · ${r.year}` : ''}
                  </p>
                </div>
                <div className="ledger-actions">
                  <button
                    className="tome-btn tome-btn--primary ledger-btn"
                    onClick={() => pick(r)}
                    disabled={pickingId === r.workId}
                  >
                    {pickingId === r.workId ? 'Opening…' : 'Examine'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

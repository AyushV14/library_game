import { useEffect, useState, useCallback } from 'react';
import { readWishlist, removeFromWishlist } from './wishlist.js';
import { amazonUrl } from '../api/openLibrary.js';

export function WishlistPanel({ onClose }) {
  const [list, setList] = useState(() => readWishlist());

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleRemove = useCallback((workId) => {
    setList(removeFromWishlist(workId));
  }, []);

  const empty = list.length === 0;

  return (
    <div className="tome-backdrop" onClick={onClose}>
      <div className="ledger" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="tome-close" onClick={onClose} aria-label="Close">×</button>

        <span className="tome-corner tl">❦</span>
        <span className="tome-corner tr">❦</span>
        <span className="tome-corner bl">❦</span>
        <span className="tome-corner br">❦</span>

        <header className="ledger-header">
          <p className="atlas-eyebrow">— set aside for later —</p>
          <h2 className="atlas-title">The Reading List</h2>
          <div className="tome-divider" aria-hidden="true"><span>❦</span></div>
        </header>

        {empty ? (
          <div className="ledger-empty">
            <span className="ledger-empty-glyph" aria-hidden="true">✦</span>
            <p className="ledger-empty-headline">An empty shelf</p>
            <p className="ledger-empty-detail">
              You haven't set aside any volumes yet.<br/>
              Explore the bookshelves and tap <em>set aside</em> to add to your list.
            </p>
          </div>
        ) : (
          <>
            <p className="ledger-count">
              {list.length} {list.length === 1 ? 'volume' : 'volumes'} in your keeping
            </p>
            <ul className="ledger-list">
              {list.map((book) => (
                <li key={book.workId} className="ledger-row">
                  <div className="ledger-cover">
                    {book.coverUrl ? (
                      <img src={book.coverUrl} alt="" />
                    ) : (
                      <span className="ledger-cover-fallback">❦</span>
                    )}
                  </div>
                  <div className="ledger-info">
                    <h3 className="ledger-title" title={book.title}>{book.title}</h3>
                    <p className="ledger-author" title={book.author}>by {book.author}</p>
                  </div>
                  <div className="ledger-actions">
                    <a className="tome-btn tome-btn--primary ledger-btn"
                       href={amazonUrl(book.isbn, book.title)}
                       target="_blank" rel="noopener noreferrer">
                      Procure
                    </a>
                    <button
                      className="tome-btn ledger-btn ledger-btn--remove"
                      onClick={() => handleRemove(book.workId)}
                      aria-label={`Remove ${book.title}`}
                    >
                      Return
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

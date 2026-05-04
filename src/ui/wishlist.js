// Wishlist persistence in localStorage. Wrapped in try/catch — corrupted JSON
// is treated as empty rather than crashing the game.

const KEY = 'cozyLibrary.wishlist';

export function readWishlist() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeWishlist(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Quota exceeded or storage disabled — silently drop.
  }
}

export function addToWishlist(book) {
  const list = readWishlist();
  if (list.some((b) => b.workId === book.workId)) return list; // dedupe
  const next = [
    ...list,
    {
      workId: book.workId,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      isbn: book.isbn,
      synopsis: book.synopsis,
      addedAt: new Date().toISOString(),
    },
  ];
  writeWishlist(next);
  return next;
}

export function removeFromWishlist(workId) {
  const next = readWishlist().filter((b) => b.workId !== workId);
  writeWishlist(next);
  return next;
}

export function isInWishlist(workId) {
  return readWishlist().some((b) => b.workId === workId);
}

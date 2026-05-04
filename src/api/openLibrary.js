// Open Library client — no key, CORS-friendly. Endpoints:
//   GET /subjects/{slug}.json?limit=50  → { works: [...] }
//   GET /works/{key}.json               → full work record (description)
//   covers.openlibrary.org/b/id/{cover_id}-L.jpg

const BASE = 'https://openlibrary.org';

// Per-tab in-memory cache so re-rolling a shelf doesn't re-fetch the subject.
const subjectCache = new Map();

export async function fetchSubject(slug) {
  if (subjectCache.has(slug)) return subjectCache.get(slug);
  const res = await fetch(`${BASE}/subjects/${slug}.json?limit=50`);
  if (!res.ok) throw new Error(`subject "${slug}" fetch failed (${res.status})`);
  const data = await res.json();
  subjectCache.set(slug, data);
  return data;
}

export async function fetchWorkDetails(workKey) {
  const res = await fetch(`${BASE}${workKey}.json`);
  if (!res.ok) throw new Error(`work fetch failed (${res.status})`);
  return res.json();
}

export function coverUrl(coverId, size = 'L') {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

export function amazonUrl(isbn, title) {
  if (isbn) return `https://www.amazon.com/dp/${isbn}`;
  return `https://www.amazon.com/s?k=${encodeURIComponent(title)}+book`;
}

// Lightweight search results — title, author, single cover. Use
// fetchBookByWorkKey to enrich a chosen result with synopsis + alt covers.
export async function searchBooks(query, limit = 10) {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    fields: 'key,title,author_name,cover_i,isbn,first_publish_year',
  });
  const res = await fetch(`${BASE}/search.json?${params}`);
  if (!res.ok) throw new Error(`search failed (${res.status})`);
  const data = await res.json();
  return (data.docs || []).map((doc) => ({
    workId: doc.key,
    title: doc.title || 'Untitled',
    author: doc.author_name?.[0] || 'Unknown author',
    coverUrl: coverUrl(doc.cover_i, 'M'),
    isbn: doc.isbn?.[0] || null,
    year: doc.first_publish_year || null,
  }));
}

// Enrich a single work with synopsis + alternate covers. `fallback` carries
// fields we already have from search results so the UI doesn't go blank if
// the work record is missing them.
export async function fetchBookByWorkKey(workKey, fallback = {}) {
  const coverIds = new Set();
  let synopsis = null;
  let title = fallback.title;

  try {
    const detail = await fetchWorkDetails(workKey);
    title = detail.title || title;
    if (typeof detail.description === 'string') synopsis = detail.description;
    else if (detail.description?.value) synopsis = detail.description.value;
    if (Array.isArray(detail.covers)) {
      for (const id of detail.covers) if (id > 0) coverIds.add(id);
    }
  } catch {
    // Fall through to the fallback values.
  }

  const covers = [...coverIds].slice(0, 5).map((id) => coverUrl(id, 'L'));

  return {
    workId: workKey,
    title: title || 'Untitled',
    author: fallback.author || 'Unknown author',
    coverUrl: covers[0] || fallback.coverUrl || null,
    covers: covers.length > 0 ? covers : (fallback.coverUrl ? [fallback.coverUrl] : []),
    synopsis,
    isbn: fallback.isbn || null,
  };
}

// Returns: { workId, title, author, coverUrl, covers[], synopsis, isbn }.
// `covers` is up to 5 alternate cover URLs from the work record (different
// editions, redesigns, etc). The primary `coverUrl` is the first entry.
export async function fetchRandomBook(genreSlug) {
  const subject = await fetchSubject(genreSlug);
  const works = subject.works || [];
  if (works.length === 0) throw new Error(`no books in "${genreSlug}"`);

  const work = works[Math.floor(Math.random() * works.length)];

  const coverIds = new Set();
  if (work.cover_id && work.cover_id > 0) coverIds.add(work.cover_id);

  let synopsis = null;
  try {
    const detail = await fetchWorkDetails(work.key);
    if (typeof detail.description === 'string') synopsis = detail.description;
    else if (detail.description?.value) synopsis = detail.description.value;
    if (Array.isArray(detail.covers)) {
      for (const id of detail.covers) if (id > 0) coverIds.add(id);
    }
  } catch {
    // Non-fatal — popup will show fallback text.
  }

  const covers = [...coverIds].slice(0, 5).map((id) => coverUrl(id, 'L'));

  return {
    workId: work.key,
    title: work.title || 'Untitled',
    author: work.authors?.[0]?.name || 'Unknown author',
    coverUrl: covers[0] || null,
    covers,
    synopsis: synopsis || null,
    isbn: work.availability?.isbn || null,
  };
}

// Open Library subject slugs are inconsistent (e.g. "thrillers" works but
// "thriller" doesn't, "self-help" uses a hyphen). This list is curated to
// known-working subjects. If one turns out to be empty, the BookPopup's
// error state lets the user pick another genre.

export const GENRES = [
  { display: 'Fantasy',            api: 'fantasy' },
  { display: 'Science Fiction',    api: 'science_fiction' },
  { display: 'Mystery',            api: 'mystery' },
  { display: 'Romance',            api: 'romance' },
  { display: 'Horror',             api: 'horror' },
  { display: 'Thriller',           api: 'thrillers' },
  { display: 'Historical Fiction', api: 'historical_fiction' },
  { display: 'Biography',          api: 'biography' },
  { display: 'History',            api: 'history' },
  { display: 'Philosophy',         api: 'philosophy' },
  { display: 'Poetry',             api: 'poetry' },
  { display: 'Children',           api: 'juvenile_fiction' },
  { display: 'Young Adult',        api: 'young_adult_fiction' },
  { display: 'Classics',           api: 'classic_literature' },
  { display: 'Adventure',          api: 'adventure' },
  { display: 'Cooking',            api: 'cooking' },
  { display: 'Self Help',          api: 'self-help' },
];

const LS_KEY = 'cozyLibrary.genre';
const DEFAULT = 'fantasy';

export function readSavedGenre() {
  try {
    const v = localStorage.getItem(LS_KEY);
    return GENRES.some((g) => g.api === v) ? v : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

export function saveGenre(api) {
  try { localStorage.setItem(LS_KEY, api); } catch {}
}

export function genreDisplay(api) {
  return GENRES.find((g) => g.api === api)?.display ?? api;
}

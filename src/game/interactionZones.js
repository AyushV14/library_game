// Interaction zones — rectangles in map (tilemap pixel) coordinates. When the
// player's feet are inside one, the "press E" prompt shows and pressing E
// emits an `interact` event with that zone's id.

export const INTERACTION_ZONES = [
  // Top-wall bookshelves, left → right.
  { id: 'bookshelf-top-1', x: 70,  y: 185, w: 80,  h: 25, label: 'Browse books' },
  { id: 'bookshelf-top-2', x: 170, y: 185, w: 70, h: 35, label: 'Browse books' },
  { id: 'bookshelf-top-3', x: 395, y: 185, w: 70,  h: 25, label: 'Browse books' }, // right-of-clock

  // Left-wall book stacks, top → bottom.
  { id: 'bookshelf-left-1', x: 30, y: 215, w: 55, h: 45, label: 'Browse books' },
  { id: 'bookshelf-left-2', x: 30, y: 395, w: 55, h: 45, label: 'Browse books' },
  { id: 'bookshelf-left-3', x: 30, y: 585, w: 55, h: 35, label: 'Browse books' },

  // C-table (wishlist) — entry gap and inside the U.
  { id: 'wishlist-table', x: 235, y: 230, w: 100, h: 100, label: 'Open wishlist' },

  // Globe — strip directly above the globe.
  { id: 'globe', x: 220, y: 470, w: 110, h: 50, label: 'Pick a genre' },

  // Reading table — strip directly above the table.
  { id: 'reading-table', x: 395, y: 405, w: 150, h: 35, label: 'Search books' },

  // Chest at the top-right — hides a note. Zone overlaps the chest itself
  // (chest has no collision rectangle, so the player can step right onto it).
  { id: 'chest', x: 465, y: 195, w: 85, h: 50, label: 'Read the note' },
];

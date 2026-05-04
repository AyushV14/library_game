// Small parchment tab pinned to the top-right of the viewport during gameplay.
// Click it (or press Esc) to bring up the quit confirmation.

export function QuitTab({ onClick }) {
  return (
    <button
      className="quit-tab"
      onClick={onClick}
      aria-label="Leave the library"
      title="Leave the library  (Esc)"
    >
      <span className="quit-tab-glyph" aria-hidden="true">↩</span>
      <span className="quit-tab-label">leave</span>
    </button>
  );
}

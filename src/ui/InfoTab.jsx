// Sits below the QuitTab. Click (or press I) to reopen the instructions
// without leaving the game.

export function InfoTab({ onClick }) {
  return (
    <button
      className="info-tab"
      onClick={onClick}
      aria-label="How to read"
      title="How to read  (I)"
    >
      <span className="info-tab-glyph" aria-hidden="true">?</span>
      <span className="info-tab-label">how to</span>
    </button>
  );
}

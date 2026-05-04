import { useEffect, useState, useCallback } from 'react';
import { eventBus } from '../game/eventBus.js';
import { startGame, stopGame } from '../game/start.js';
import { BookPopup } from './BookPopup.jsx';
import { GenreMenu } from './GenreMenu.jsx';
import { WishlistPanel } from './WishlistPanel.jsx';
import { SearchPanel } from './SearchPanel.jsx';
import { MainMenu } from './MainMenu.jsx';
import { InstructionsPanel } from './InstructionsPanel.jsx';
import { QuitConfirm } from './QuitConfirm.jsx';
import { QuitTab } from './QuitTab.jsx';
import { InfoTab } from './InfoTab.jsx';
import { NotePopup } from './NotePopup.jsx';
import { readSavedGenre, saveGenre } from '../api/genres.js';

// Top-level app state machine:
//   menu        — main menu shown, Phaser not yet booted
//   instructions— instructions overlay, Phaser still not booted
//   playing     — game running, popups can open over it

export function App() {
  const [stage, setStage] = useState('menu');

  // Active in-game overlay (only used when stage === 'playing'). The
  // 'quit-confirm' kind is special — it's triggered by the quit tab/Esc
  // rather than any in-world interaction zone.
  const [popup, setPopup] = useState(null);
  const [genre, setGenre] = useState(() => readSavedGenre());

  const closePopup = useCallback(() => {
    setPopup(null);
    eventBus.emit('overlay:close');
  }, []);

  const openPopup = useCallback((next) => {
    setPopup(next);
    eventBus.emit('overlay:open');
  }, []);

  const pickGenre = useCallback((api) => {
    setGenre(api);
    saveGenre(api);
  }, []);

  const handlePickFromSearch = useCallback((book) => {
    setPopup({ kind: 'book', book });
  }, []);

  const enterGame = useCallback(() => {
    setStage('playing');
    startGame();
  }, []);

  const leaveToMenu = useCallback(() => {
    stopGame();
    setPopup(null);
    eventBus.emit('overlay:close');
    setStage('menu');
  }, []);

  const askQuit = useCallback(() => {
    openPopup({ kind: 'quit-confirm' });
  }, [openPopup]);

  const openInstructions = useCallback(() => {
    openPopup({ kind: 'instructions' });
  }, [openPopup]);

  // Wire game→React interaction events while playing.
  useEffect(() => {
    if (stage !== 'playing') return;
    const handler = ({ id }) => {
      if (id.startsWith('bookshelf-')) {
        openPopup({ kind: 'book' });
      } else if (id === 'globe') {
        openPopup({ kind: 'genre' });
      } else if (id === 'wishlist-table') {
        openPopup({ kind: 'wishlist' });
      } else if (id === 'reading-table') {
        openPopup({ kind: 'search' });
      } else if (id === 'chest') {
        openPopup({ kind: 'note' });
      }
    };
    eventBus.on('interact', handler);
    return () => eventBus.off('interact', handler);
  }, [stage, openPopup]);

  // Esc in the bare playing state (no popup open) brings up the quit confirm.
  // Pressing I opens the instructions panel without leaving the game.
  // Each individual popup handles its own Esc to close itself first.
  useEffect(() => {
    if (stage !== 'playing' || popup) return;
    const onKey = (e) => {
      if (e.key === 'Escape') askQuit();
      else if (e.key === 'i' || e.key === 'I') openInstructions();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, popup, askQuit, openInstructions]);

  if (stage === 'menu') {
    return (
      <MainMenu
        onStart={enterGame}
        onInstructions={() => setStage('instructions')}
        onQuit={() => { /* no-op */ }}
      />
    );
  }

  if (stage === 'instructions') {
    return (
      <InstructionsPanel
        onBack={() => setStage('menu')}
        onStart={enterGame}
      />
    );
  }

  // stage === 'playing'
  return (
    <>
      <QuitTab onClick={askQuit} />
      <InfoTab onClick={openInstructions} />

      {popup?.kind === 'book' && (
        <BookPopup
          key={popup.book?.workId || `random-${genre}`}
          genre={popup.book ? null : genre}
          initialBook={popup.book || null}
          onClose={closePopup}
        />
      )}
      {popup?.kind === 'genre' && (
        <GenreMenu current={genre} onPick={pickGenre} onClose={closePopup} />
      )}
      {popup?.kind === 'wishlist' && (
        <WishlistPanel onClose={closePopup} />
      )}
      {popup?.kind === 'search' && (
        <SearchPanel onPickBook={handlePickFromSearch} onClose={closePopup} />
      )}
      {popup?.kind === 'quit-confirm' && (
        <QuitConfirm onStay={closePopup} onLeave={leaveToMenu} />
      )}
      {popup?.kind === 'instructions' && (
        <InstructionsPanel onBack={closePopup} onStart={closePopup} inGame />
      )}
      {popup?.kind === 'note' && (
        <NotePopup
          onClose={() => {
            // Mark the chest opened (persists across reloads, hides the
            // floating "!" indicator the next time the scene checks).
            eventBus.emit('chest:opened');
            closePopup();
          }}
        />
      )}
    </>
  );
}

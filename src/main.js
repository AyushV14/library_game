import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import { App } from './ui/App.jsx';

// Phaser is no longer booted here — the React App owns the lifecycle and
// calls startGame() once the player clicks "Start Reading" on the main menu.
const uiRoot = createRoot(document.getElementById('ui-layer'));
uiRoot.render(createElement(App));

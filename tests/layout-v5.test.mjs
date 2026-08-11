import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');

const index = read('index.html');
const theme = read('css', 'theme-v5.css');
const layout = read('js', 'layout-v5.js');

/* Wiring: order matters. theme-v5 must load after app.css, and layout-v5
   after app.js, or the overrides lose the cascade. */
assert.ok(index.includes('href="./css/theme-v5.css"'), 'theme-v5.css must be linked');
assert.ok(index.includes('src="./js/layout-v5.js" defer'), 'layout-v5.js must be loaded');
assert.ok(index.indexOf('css/app.css') < index.indexOf('css/theme-v5.css'),
  'theme-v5.css must come after app.css');
assert.ok(index.indexOf('js/app.js') < index.indexOf('js/layout-v5.js'),
  'layout-v5.js must come after app.js');
assert.ok(!index.includes('type="module"'), 'must stay module-free for file:// use');
assert.ok(!layout.match(/^import\s/m), 'layout-v5 must not use ES imports');

/* The three fixes that were each individually enough to break the board. */
assert.ok(theme.includes('width:var(--l5-board)!important'),
  'board size must beat the inline width written by fitBoard() in app.js');
assert.ok(theme.includes('max-width:none!important'),
  'zoom must clear the max-width:100% clamp in app.css');
assert.ok(theme.includes('align-items:stretch!important'),
  'the HUD must stretch past app.css align-items:start');

/* The layout must be measured, not guessed from width breakpoints. */
assert.ok(!/@media[^{]*max-width/.test(theme),
  'theme-v5 must not reintroduce width breakpoints for layout');
assert.ok(layout.includes('clientWidth') && layout.includes('clientHeight'),
  'layout must measure the real viewport');
assert.ok(layout.includes('MutationObserver'),
  'layout must re-run after app.js re-renders #app');
assert.ok(theme.includes('prefers-reduced-motion'), 'motion must be opt-out');

/* The board panel must carry an explicit height. Content-based sizing let
   Chromium resolve the flex base size from app.css .board-wrap{min-height:0},
   which pushed the board up under the top bar on short viewports and made
   the first rows untappable. */
assert.ok(theme.includes('flex:0 0 var(--l5-board);width:100%;height:var(--l5-board)'),
  'board panel must be sized explicitly, not from content');
assert.ok((theme.match(/display:block!important/g) || []).length >= 3,
  'panel and wrap must use block layout: as flex items under app.css they shrank ' +
  'below their own flex-basis and pushed the board under the top bar');

console.log('Link Five v5 layout/theme checks: PASS');

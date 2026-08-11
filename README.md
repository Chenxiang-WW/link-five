# Link Five Web v4.9 — Production Build

A static HTML5/Web JavaScript version of Link Five using the supplied original artwork and sounds.

## Run locally

A static HTTP server is recommended because ES modules and browser asset loading are more reliable over HTTP(S):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

For a quick local desktop test, opening `index.html` directly may work, but production deployment should always use HTTPS.

## Deploy

Upload the **contents of this directory** as the website root:

- `index.html`
- `manifest.json`
- `asset-manifest.json`
- `css/app.css`
- `js/app.js`
- `js/engine.js`
- `assets/...`

Do not upload only `index.html`.

## Production changes in v4.9

- Real-time timer UI updates without rerendering the whole game.
- Timer uses an absolute wall-clock deadline, so background tabs/lock-screen time cannot pause the turn.
- Review Board is a true locked review state instead of another modal.
- Timeout auto-play searches the complete remaining card pool and has no arbitrary attempt cap; it stops only when a legal action is found or no legal action exists anywhere in the remaining pool.
- Crow removes the latest placed piece correctly and clears its latest-placement marker.
- Rules → Back returns to the screen that opened Rules.
- Handoff removes the hand/control blocks from the background entirely; no white privacy rectangle.
- Message and handoff reason are stored as translation keys/IDs so language changes update current text.
- Board generation has retry/error recovery.
- All required PNG and WAV assets are checked with timeouts before the game starts.
- Audio files are preloaded after integrity checks.
- Game CSS and JavaScript are split into separate production files.
- Automated engine tests cover board generation, adjacency, line detection, double-line wins, protection, Crow targets, and Wild Seed targets.
- Board pieces use layered glossy 3D-style tokens for clearer visual hierarchy.

## Rules clarified in v4.9

- A single move may complete two separate five-lines; both count immediately.
- For a six/seven-piece run, only the exact five-piece sequence recorded as completed becomes protected. Extra extension pieces are not protected unless they form another completed line.


### v4.9 critical fix
- No ES modules: works when `index.html` is opened directly from `file://` as well as HTTPS hosting.
- Added visible fatal-error screen instead of silent blank pages.
- Board uses a maximum-board layout across desktop, landscape and portrait devices.
- Utility buttons moved out of the top bar to free vertical space for the board.
- Audio preload failures are non-fatal; missing image assets remain fatal.


## v4.9 Mobile visual priority
On phones, the layout prioritizes the board, piece size, all five hand cards, and the current-player/timer HUD. Rules/New Game move into compact top-bar controls; message and secondary utility rows yield space instead of forcing scrolling. The hand remains a fixed five-column layout with no horizontal scrolling.

---

## v5 — mobile board + visual pass

Two new files. Nothing in `js/app.js`, `js/engine.js` or `css/app.css` was
modified, so this layer can be removed by deleting two lines from
`index.html` if you ever need the old behaviour back.

- `css/theme-v5.css` — loaded after `app.css`
- `js/layout-v5.js` — loaded after `app.js`

### The problem it fixes

`css/app.css` contains 15 overlapping `@media` blocks for portrait phones,
each re-declaring the board size. Which one wins depends on the device's
exact CSS pixel width, and three separate things were quietly capping the
board:

1. `fitBoard()` in `app.js` writes an **inline** `width` on `.board`, which
   overrides any stylesheet rule that is not `!important`.
2. `.board{max-width:100%}` in `app.css` clamps the board to its wrapper.
3. `.side{align-items:start}` on phones stopped the HUD stretching to full
   width.

On **iPhone 15 Pro Max in Safari** (430 × 932 CSS px) the cap was
`.board-panel{max-height:52dvh}` — a rule from an older version that no
later block ever overrode. With the Safari toolbars showing, `dvh` collapses
to about 768, and 52% of 768 is 399px. That is exactly the board width in
the reported screenshots, and it is why roughly a quarter of the screen
below the hand was empty.

Measured board width before and after:

| Viewport                        | Before | After |
| ------------------------------- | -----: | ----: |
| 430 × 768 (15 Pro Max, toolbars)|  399px | 430px |
| 430 × 932 (15 Pro Max, full)    |  399px | 430px |
| 375 × 553 (SE, toolbars)        |  288px | 327px |
| 642 × 1387                      |  288px | 642px |
| 932 × 430 (landscape)           |  376px | 383px |

The board is +7.8% wider on the 15 Pro Max, cells go from 35.4px to 36.9px,
and the icons inside them are about 15% larger because they now run to 98%
of the cell instead of 88%. The bigger change is that the dead space is
gone: hand cards went from 97px to 123px tall and the score and hint strips
are back.

### How the layout works now

`layout-v5.js` measures the real viewport once per render and writes CSS
variables (`--l5-board`, `--l5-card`, `--l5-hud`, `--l5-top`, `--l5-ctrl`,
`--l5-lift`, `--l5-gap`) that `theme-v5.css` consumes. No width
breakpoints are involved, so behaviour is identical on any device:

- The board gets the full physical width, always.
- Whatever height is left goes to the hand cards (97px → 122px tall at
  428pt), then to the HUD and the action button.
- What still remains is split ~45/55 above and below the board, so the
  HUD + hand + action cluster sits in the thumb zone instead of leaving a
  void at the bottom of the screen.
- The strips that used to be `display:none` on phones — the per-team score
  (`0 · 0/2`) and the one-line hint — come back whenever there is room.
- It re-runs on `resize`, `orientationchange`, `visualViewport` resize, and
  on a `MutationObserver` watching `#app`, because `app.js` re-renders the
  whole screen on every action.

### Board size ceiling, and the zoom control

An 11 × 11 square board on a portrait phone is hard-capped at the screen
width: 428 ÷ 11 ≈ 38px per cell is the physical limit, and landscape is no
better because the board becomes height-bound at the same number. Making
the cells genuinely larger therefore requires giving up the full overview,
so there is a zoom button in the top bar cycling 1× / 1.45× / 1.9×. At 1.9×
the board is rendered at 813px inside a drag-to-pan window; tap back to 1×
for the whole board.

### Visual direction

The palette is taken from the card artwork rather than from iOS defaults:
sun-bleached paper ground, the board as a wooden seed tray of plowed plots
with a low-contrast checkerboard (which is what makes an 11 × 11 grid
scannable), barn red and denim blue for the teams, gold gate posts on the
wild corners.

The one deliberate signature: **the board rim and the HUD edge are painted
with the active team's colour.** In a pass-and-play game the most common
confusion is whose turn it is, and this answers it from peripheral vision.

Also: crop artwork dims under a placed token so the token reads clearly;
the latest-move ring takes its colour from the token that was just played,
not from the player about to move; legal plots pulse a ring rather than
their own geometry (a tap target should never animate its size); a
completed five draws itself in like twine. `prefers-reduced-motion` turns
all of it off.

### Two bugs found while testing this, both now covered

1. **The board could sit under the top bar.** `app.css` makes both
   `.board-panel` and `.board-wrap` flex containers with `min-height:0`.
   Chromium then resolved the wrap's height about 39px *below its own
   flex-basis*, and the over-tall board, centred in a too-short wrap,
   overflowed upwards behind `.game-top`. On a 375 × 553 viewport the top
   two rows of the board were genuinely untappable. Both elements are now
   `display:block` with explicit heights, so no flex shrinking can occur.
2. **Legal-move plots animated their own geometry.** The highlight pulse was
   a `transform:scale()` on `.cell`, which means a tap target that never
   stops moving. The pulse now runs on a pseudo-element ring instead.


### iPhone 15 Pro Max / iOS Safari

Tuned and verified against the reporter's actual device. Safari's viewport
there is 430 x ~768pt with the toolbars shown (932pt screen minus the top
status area and the bottom toolbar), which is the profile the layout is
measured against:

| Mode        | Board | Cell size |
| ----------- | ----: | --------: |
| Classic 11x11 | 430px | 36.9px |
| Competitive 9x9 | 430px | 44.9px |

iOS-specific handling:

- `theme-color` and the manifest colours are the paper ground (`#F1E9D9`),
  so Safari's toolbars tint to match the page instead of staying grey.
- `touch-action:manipulation` on buttons, hand cards and board cells kills
  the 300ms tap delay and double-tap-to-zoom on those targets.
- `env(safe-area-inset-bottom)` is read through a probe element and folded
  into the bottom padding, so the action row never sits under the Home
  indicator or hard against the toolbar edge.
- The board size comes from a measured `clientHeight`, not from `100dvh`
  arithmetic, so Safari collapsing or expanding its toolbar cannot strand
  the layout.
- `manifest.json` had `"orientation": "landscape"`, which would have locked
  a home-screen install to landscape on a portrait-first game. Now `"any"`.

### Tests

`tests/layout-v5.test.mjs` locks in the wiring and the three overrides
above, so a future "final" build cannot silently reintroduce the bug.

```bash
for f in tests/*.mjs; do node "$f"; done
```

Beyond the static tests, this build was driven through real gameplay in a
headless browser at nine viewports × both modes (18 runs): five moves each
through the handoff flow, plus a language switch and a zoom cycle, asserting
each time that no element hides under the top bar, nothing leaves the
viewport, the page never scrolls, and every hand card and board corner is
hit-testable. All 18 runs are clean with no console errors.


### v5.1 — fixes from real-device feedback (iPhone 15 Pro Max, Safari)

**Home screen: the logo overlapped the language buttons.** `app.css` sets
`.screen{min-height:0}` and pins `.menu-head` with `position:absolute`, so
once the hero was vertically centred it slid underneath that row. The header
is now a normal flow item at the top of a full-height flex column and the
hero owns whatever space is left, which makes overlap structurally
impossible at any viewport height. The logo grew from 240px to
`min(330px, 80vw)` — 330px on a Pro Max, 300px on an iPhone SE, still with
clearance from the language row.

**Legal target plots were nearly invisible.** The board is warm cream and
the target highlight was pale gold on top of it — barely a difference in
either hue or lightness. Worse, gold meant three different things at once:
wild corner, legal target, and completed five. The palette is now one
colour per meaning:

| Colour | Meaning |
| --- | --- |
| Green (`#2F7D33` ring on `#C9E7C2`) | You may plant here |
| Gold (`#C4881A` on `#F7E2A8`) | Completed five / protected piece |
| Purple | Crow removal target |
| Warm stone | Wild corner (belongs to both teams) |
| Team red / blue | Tokens, board rim, HUD edge |

Colour alone is still not the strongest signal, so contrast does the real
work: **once a card is selected, illegal plots drop to 45% opacity.**
Occupied plots only go to 82%, because those are what you plan around — the
dim exists to quiet 100 crop icons, not to hide the game state.

**A disabled button looked enabled.** `更换死牌` at `opacity:.55` on a red
fill read as a solid mauve button. Disabled controls are now flat grey with
no shadow.

Note for the gauntlet: it used to click only hand card #1, so a legitimately
dead card showed up as "0 moves". It now tries the whole hand before
reporting a problem.

### Not done

`css/app.css` still contains the 15 conflicting media-query blocks. They
are now inert for the game screen, but deleting them would make the file
much easier to reason about. That is a larger, riskier edit and should be
done as its own change with the tests green before and after.

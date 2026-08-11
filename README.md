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

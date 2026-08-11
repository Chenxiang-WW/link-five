/* =======================================================================
   Link Five · layout-v5
   Loaded AFTER js/app.js. It never touches game state — it only measures
   the viewport and writes CSS variables that css/theme-v5.css consumes.

   Why this exists: app.css contains 15 overlapping media-query blocks that
   each try to size the board, so the winner depends on the device's exact
   CSS pixel width. On a 642px-wide viewport the board collapsed to 288px.
   Measuring once at runtime removes the guesswork: the board gets the full
   physical width, and whatever height is left over is spent on the hand.
   ======================================================================= */
(function () {
  'use strict';

  var GAP = 5;          // gap between stacked blocks (matches --l5-gap)
  var HAND_PAD = 10;    // .hand-card vertical padding
  var SCORE_H = 30;     // score strip height
  var HINT_H = 22;      // one-line hint height
  var ZOOM_STEPS = [1, 1.45, 1.9];
  var zoom = 0;
  var safeBottom = null;
  var queued = false;

  function clamp(lo, v, hi) { return Math.max(lo, Math.min(hi, v)); }
  function q(sel) { return document.querySelector(sel); }

  /* env(safe-area-inset-bottom) is only readable through a probe element. */
  function readSafeBottom() {
    if (safeBottom !== null) return safeBottom;
    try {
      var probe = document.createElement('div');
      probe.style.cssText =
        'position:fixed;left:0;bottom:0;width:0;pointer-events:none;' +
        'height:env(safe-area-inset-bottom,0px)';
      document.body.appendChild(probe);
      safeBottom = probe.offsetHeight || 0;
      probe.parentNode.removeChild(probe);
    } catch (e) { safeBottom = 0; }
    return safeBottom;
  }

  function setVars(root, vars) {
    for (var k in vars) root.style.setProperty(k, vars[k]);
  }

  /* ---- whose turn is it: paint the board rim and HUD to match ---------- */
  function applyTurn() {
    var token = q('.current-token');
    var blue = !!(token && token.classList.contains('blue'));
    document.body.classList.toggle('l5-turn-blue', blue);
    document.body.classList.toggle('l5-turn-red', !blue && !!token);
  }

  /* ---- the zoom control, injected into the game's own top bar ---------- */
  function syncZoomButton() {
    var right = q('.game-top .right');
    if (!right) return;
    var btn = right.querySelector('.l5-zoom-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'btn small l5-zoom-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Board zoom');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        zoom = (zoom + 1) % ZOOM_STEPS.length;
        apply();
        centreBoard();
      });
      right.insertBefore(btn, right.firstChild);
    }
    btn.textContent = ZOOM_STEPS[zoom] + '\u00d7';
    btn.classList.toggle('is-on', zoom > 0);
  }

  function centreBoard() {
    var wrap = q('.board-wrap');
    if (!wrap) return;
    wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
    wrap.scrollTop = (wrap.scrollHeight - wrap.clientHeight) / 2;
  }

  /* ---- the actual budget ---------------------------------------------- */
  function apply() {
    var screen = q('.game-screen');
    var body = document.body;
    if (!screen) {
      body.classList.remove('l5-portrait', 'l5-landscape',
        'l5-has-score', 'l5-has-hint', 'l5-zoom');
      return;
    }

    var vw = screen.clientWidth;
    var vh = screen.clientHeight;
    if (!vw || !vh) return;

    /* Leave desktop alone: app.css already handles wide viewports well. */
    if (vw > 1024) {
      body.classList.remove('l5-portrait', 'l5-landscape',
        'l5-has-score', 'l5-has-hint', 'l5-zoom');
      applyTurn();
      return;
    }

    var portrait = vh >= vw;
    body.classList.toggle('l5-portrait', portrait);
    body.classList.toggle('l5-landscape', !portrait);

    var safe = readSafeBottom();
    var hasHand = !!q('.hand');
    var hasReview = !!q('.review-summary');
    var reviewH = hasReview ? 74 : 0;
    var vars = { '--l5-safe': safe + 'px', '--l5-gap': GAP + 'px' };

    if (!portrait) {
      /* Landscape: the board is height-bound, the rail is fixed. */
      var ltop = clamp(30, Math.round(vh * 0.085), 42);
      /* The board is height-bound in landscape, so size it first and hand
         every remaining pixel of width to the rail — otherwise the hand
         cards end up as unreadable slivers. */
      var lboard = Math.max(140, Math.min(vh - ltop - 10 - safe, vw - 218));
      var rail = clamp(200, vw - lboard - 18, Math.round(vw * 0.52));
      vars['--l5-top'] = ltop + 'px';
      vars['--l5-rail'] = rail + 'px';
      vars['--l5-board'] = lboard + 'px';
      vars['--l5-lift'] = '0px';
      vars['--l5-zoom'] = Math.round(lboard * ZOOM_STEPS[zoom]) + 'px';
      finish(screen, vars, lboard, false, false);
      return;
    }

    /* Portrait. Fixed chrome first. */
    var top = clamp(34, Math.round(vh * 0.046), 46);
    var ctrl = clamp(34, Math.round(vh * 0.042), 46);
    var hudRow = clamp(42, Math.round(vh * 0.05), 54);

    /* A hand card must fit a square crop plus two lines of name. */
    var cardW = (vw - 12 - 10 - 4 * GAP) / 5;
    var cardMin = Math.round(cardW * 1.3);   // square crop + two lines of name
    var cardMax = Math.round(cardW * 1.58);  // beyond this a card reads as a sliver

    /* Try the richest layout first, then drop the optional strips. */
    function plan(withScore, withHint) {
      var hud = hudRow + (withScore ? SCORE_H : 0);
      var kids = 1 /* hud */ + (hasHand || hasReview ? 1 : 0) +
                 (withHint ? 1 : 0) + 1 /* controls */;
      var gaps = GAP * kids;
      var pool = vh - top - ctrl - hud - gaps - 4 - safe -
                 (withHint ? HINT_H : 0) - (hasHand ? HAND_PAD : 0) - reviewH;
      var need = hasHand ? cardMin : 0;
      return { hud: hud, pool: pool, board: Math.min(vw, pool - need),
               score: withScore, hint: withHint };
    }

    var p = plan(true, true);
    if (p.board < vw) p = plan(true, false);
    if (p.board < vw) p = plan(false, false);

    var board = clamp(140, p.board, vw);
    var card = 0;
    if (hasHand) card = clamp(cardMin, p.pool - board, cardMax);

    /* Whatever is still unspent becomes one clean gap under the board, so
       the HUD + hand + action cluster sits in the thumb zone instead of
       leaving a void at the bottom of the screen. A little of it goes into
       the HUD and the button first, since both are touch targets. */
    var slack = Math.max(0, p.pool - board - card);
    var hudBump = Math.min(slack, 16); slack -= hudBump;
    var ctrlBump = Math.min(slack, 14); slack -= ctrlBump;
    var gapBump = Math.min(Math.floor(slack / 4), 10); slack -= gapBump * 4;
    /* Split what is still unspent ~45/55 above and below the board, so a
       very tall screen reads as framing rather than as a hole. */
    vars['--l5-gap'] = (GAP + gapBump) + 'px';
    vars['--l5-lift'] = Math.round(slack * 0.45) + 'px';

    vars['--l5-top'] = top + 'px';
    vars['--l5-ctrl'] = (ctrl + ctrlBump) + 'px';
    vars['--l5-hud'] = (p.hud + hudBump) + 'px';
    vars['--l5-card'] = card + 'px';
    vars['--l5-board'] = board + 'px';
    vars['--l5-zoom'] = Math.round(board * ZOOM_STEPS[zoom]) + 'px';
    finish(screen, vars, board, p.score, p.hint);
  }

  function finish(screen, vars, board, score, hint) {
    /* Grid lattice: hairline on small cells, a touch wider when there is
       room, so the plots read as separate plots either way. */
    var cols = 11;
    var boardEl = q('.board');
    if (boardEl) {
      var n = boardEl.querySelectorAll('.cell').length;
      if (n > 0) cols = Math.round(Math.sqrt(n)) || 11;
    }
    var cell = board / cols;
    vars['--l5-cellgap'] = (cell >= 46 ? 2.5 : cell >= 34 ? 2 : 1.5) + 'px';
    vars['--l5-pad'] = (cell >= 46 ? 3 : 2) + 'px';

    setVars(screen, vars);
    setVars(document.documentElement, vars);
    document.body.classList.toggle('l5-has-score', !!score);
    document.body.classList.toggle('l5-has-hint', !!hint);
    document.body.classList.toggle('l5-zoom', zoom > 0);
    applyTurn();
    syncZoomButton();
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; apply(); });
  }

  /* ---- keep in step with app.js, which re-renders #app wholesale ------- */
  function start() {
    var app = document.getElementById('app');
    if (!app) return setTimeout(start, 60);
    new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    schedule();
  }

  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('orientationchange', function () {
    setTimeout(schedule, 120);
  }, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', schedule, { passive: true });
  }

  /* A short tap confirmation on the two things you actually touch. */
  if (navigator.vibrate) {
    document.addEventListener('pointerdown', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('.cell:not([disabled]),.card')) {
        try { navigator.vibrate(6); } catch (err) {}
      }
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

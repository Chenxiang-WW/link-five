(function(global){
'use strict';
const WILD = 'wild';

function shuffle(array, rng = Math.random) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function neighbors(index, size, wild) {
  const r = Math.floor(index / size);
  const c = index % size;
  const arr = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const n = nr * size + nc;
      if (!wild.has(n)) arr.push(n);
    }
  }
  return arr;
}

function generateBoard({ size, copies, activeIds, wildIndices, rng = Math.random, maxAttempts = 350 }) {
  const wild = new Set(wildIndices);
  const total = size * size;
  const ordinary = Array.from({ length: total }, (_, i) => i).filter(i => !wild.has(i));
  const neigh = Object.fromEntries(ordinary.map(i => [i, neighbors(i, size, wild)]));
  const ordered = ordinary.slice().sort((a, b) => neigh[b].length - neigh[a].length);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const board = Array(total).fill(WILD);
    const remaining = Object.fromEntries(activeIds.map(k => [k, copies]));
    let ok = true;
    const positions = shuffle(ordered, rng).sort((a, b) => neigh[b].length - neigh[a].length);

    for (const idx of positions) {
      const blocked = new Set(neigh[idx].map(n => board[n]).filter(k => k !== WILD));
      const candidates = activeIds.filter(k => remaining[k] > 0 && !blocked.has(k));
      if (!candidates.length) {
        ok = false;
        break;
      }
      candidates.sort((a, b) => remaining[b] - remaining[a] || (rng() - 0.5));
      const key = candidates[0];
      board[idx] = key;
      remaining[key]--;
    }

    if (ok && Object.values(remaining).every(v => v === 0)) return board;
  }

  throw new Error(`Board generation failed after ${maxAttempts} attempts`);
}

function ownerMatches(owner, player) {
  return owner === player || owner === WILD;
}

function findCandidates({ placed, player, owners, size }) {
  const r = Math.floor(placed / size);
  const c = placed % size;
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  const out = [];
  const seen = new Set();

  for (const [dr, dc] of dirs) {
    const connected = [placed];
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      const i = nr * size + nc;
      if (!ownerMatches(owners[i], player)) break;
      connected.push(i);
      nr += dr;
      nc += dc;
    }
    nr = r - dr;
    nc = c - dc;
    while (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      const i = nr * size + nc;
      if (!ownerMatches(owners[i], player)) break;
      connected.unshift(i);
      nr -= dr;
      nc -= dc;
    }

    for (let start = 0; start <= connected.length - 5; start++) {
      const seq = connected.slice(start, start + 5);
      if (!seq.includes(placed)) continue;
      const key = seq.join(',');
      if (!seen.has(key)) {
        seen.add(key);
        out.push(seq);
      }
    }
  }
  return out;
}

function registerSequences({ placed, player, owners, size, completed }) {
  const existing = completed[player];
  if (existing.length >= 2) return [];

  const candidates = findCandidates({ placed, player, owners, size });
  const existingSets = existing.map(s => new Set(s));
  const existingKeys = new Set(existing.map(s => s.join(',')));
  const valid = candidates.filter(seq => {
    if (existingKeys.has(seq.join(','))) return false;
    return existingSets.every(set => seq.filter(i => set.has(i)).length <= 1);
  });

  let added = [];
  if (existing.length === 0) {
    outer:
    for (let i = 0; i < valid.length; i++) {
      for (let j = i + 1; j < valid.length; j++) {
        const overlap = valid[i].filter(x => valid[j].includes(x)).length;
        if (overlap <= 1) {
          added = [valid[i], valid[j]];
          break outer;
        }
      }
    }
    if (!added.length && valid.length) {
      valid.sort((a, b) =>
        Math.min(a.indexOf(placed), 4 - a.indexOf(placed)) -
        Math.min(b.indexOf(placed), 4 - b.indexOf(placed))
      );
      added = [valid[0]];
    }
  } else if (valid.length) {
    valid.sort((a, b) =>
      a.filter(x => existing[0].includes(x)).length -
      b.filter(x => existing[0].includes(x)).length
    );
    added = [valid[0]];
  }

  for (const seq of added) {
    if (existing.length >= 2) break;
    existing.push(seq);
  }
  return added;
}

function protectedIndices(completed) {
  const set = new Set();
  for (const player of ['red', 'blue']) {
    for (const seq of completed[player] || []) {
      for (const index of seq) set.add(index);
    }
  }
  return set;
}

function targetIndices({ board, owners, card, opponent, completed }) {
  const protectedSet = protectedIndices(completed);
  return board.map((id, i) => {
    const owner = owners[i];
    if (card.kind === 'normal') return owner === null && id === card.id;
    if (card.kind === 'seed') return owner === null;
    if (card.kind === 'crow') return owner === opponent && !protectedSet.has(i);
    return false;
  }).flatMap((ok, i) => ok ? [i] : []);
}

function chooseTimeoutCard({ hand, pool, getTargets, rng = Math.random }) {
  const legalInHand = hand.filter(id => getTargets(id).length > 0);
  if (legalInHand.length) {
    return { cardId: legalInHand[Math.floor(rng() * legalInHand.length)], deadDiscardCount: 0, source: 'hand' };
  }
  const legalInPool = pool.filter(id => getTargets(id).length > 0);
  if (!legalInPool.length) return null;
  return { cardId: legalInPool[Math.floor(rng() * legalInPool.length)], deadDiscardCount: hand.length, source: 'pool' };
}

global.LinkFiveEngine={WILD,shuffle,generateBoard,ownerMatches,findCandidates,registerSequences,protectedIndices,targetIndices,chooseTimeoutCard};
})(window);

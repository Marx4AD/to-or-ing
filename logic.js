window.TOVING_LOGIC = (() => {
  'use strict';

  const STORAGE_KEY = 'toving.progress.v1';
  const BOTH_OPTION = '兩個都可以';
  const TWO_STAR_RATIO = 0.85;
  const PASS_RATIO = 0.75;
  // A missed item comes back with 3 other items in between: current position + 4.
  const REQUEUE_OFFSET = 4;
  const MAX_REQUEUES = 2;
  const MASTERED_BOX = 2;

  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const isPlainObject = v => typeof v === 'object' && v !== null && !Array.isArray(v);

  // Fisher-Yates on a copy, so shared content arrays are never mutated.
  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function formOf(option, base) {
    if (option === BOTH_OPTION) return 'both';
    const text = option.trim().toLowerCase();
    const words = text.split(/\s+/);
    if (words[words.length - 1] !== base.toLowerCase()) return 'ing';
    return /^to\s/.test(text) ? 'to' : 'bare';
  }

  function starsFor(correct, total) {
    if (total === 0) return 0;
    if (correct === total) return 3;
    const ratio = correct / total;
    if (ratio >= TWO_STAR_RATIO) return 2;
    if (ratio >= PASS_RATIO) return 1;
    return 0;
  }

  // The key a stage's `mustCover` uses for what an item teaches (spec §4.4 Concept coverage).
  const RULE_CONCEPTS = new Set(['prep', 'subject', 'purpose']);
  function conceptOf(item) {
    if (RULE_CONCEPTS.has(item.rule)) return item.rule;
    if (item.rule === 'ing' && item.trigger === 'spend') return 'spend';
    return `${item.rule}:${item.trigger}`;
  }

  function buildRound(stages, stageId, rng = Math.random) {
    const stage = stages.find(s => s.id === stageId);
    const ownCount = stage.roundSize - stage.reviewCount;

    const buckets = new Map();
    for (const item of stage.items) {
      const form = formOf(item.answer, item.base);
      if (!buckets.has(form)) buckets.set(form, []);
      buckets.get(form).push(item);
    }
    const lanes = shuffle([...buckets.values()], rng).map(bucket => ({ items: shuffle(bucket, rng), picks: 0 }));
    const own = [];
    // Next matching item from the answer form picked least so far; ties go to the shuffled lane order,
    // which makes the fill a plain round-robin. No form dominates: "always tap V-ing" must not pass.
    const take = accepts => {
      const open = lanes.filter(lane => lane.items.some(accepts));
      if (open.length === 0) return false;
      const lane = open.reduce((least, next) => (next.picks < least.picks ? next : least));
      own.push(lane.items.splice(lane.items.findIndex(accepts), 1)[0]);
      lane.picks += 1;
      return true;
    };
    // Every round practices each concept its stage declares (R15). stop/remember/forget come in both
    // forms: drawing them from the least-picked form keeps "always to" from passing stage 5.
    for (const concept of shuffle(stage.mustCover || [], rng)) {
      if (own.length < ownCount) take(item => conceptOf(item) === concept);
    }
    while (own.length < ownCount) {
      if (!take(() => true)) break;
    }

    const earlier = stages.filter(s => s.id < stageId).flatMap(s => s.items);
    const review = shuffle(earlier, rng).slice(0, stage.reviewCount);

    return shuffle(own.concat(review), rng);
  }

  function createRound(items) {
    return {
      queue: items.slice(),
      pos: 0,
      total: items.length,
      correct: 0,
      missedIds: [],
      seen: {},
      requeues: {},
    };
  }

  function currentItem(round) {
    return round.pos < round.queue.length ? round.queue[round.pos] : null;
  }

  function isRetry(round) {
    const item = currentItem(round);
    return item !== null && round.seen[item.id] === true;
  }

  function submitAnswer(round, choice) {
    const item = currentItem(round);
    if (item === null) return null;

    const correct = choice === item.answer;
    const firstTry = round.seen[item.id] !== true;
    round.seen[item.id] = true;
    if (firstTry) {
      if (correct) round.correct += 1;
      else round.missedIds.push(item.id);
    }

    const requeues = round.requeues[item.id] || 0;
    const requeued = !correct && requeues < MAX_REQUEUES;
    if (requeued) {
      round.queue.splice(Math.min(round.pos + REQUEUE_OFFSET, round.queue.length), 0, item);
      round.requeues[item.id] = requeues + 1;
    }
    round.pos += 1;

    return { correct, firstTry, requeued };
  }

  function isRoundDone(round) {
    return round.pos >= round.queue.length;
  }

  function roundScore(round) {
    return { correct: round.correct, total: round.total, missedIds: round.missedIds.slice() };
  }

  function roundProgress(round) {
    return { index: Math.min(round.pos + 1, round.queue.length), length: round.queue.length };
  }

  function defaultProgress() {
    return { v: 1, best: {}, introSeen: {}, wrongBook: {} };
  }

  const isStars = v => Number.isInteger(v) && v >= 0 && v <= 3;
  const isIntroSeen = v => v === true;
  // A stored entry never reaches MASTERED_BOX: hitting it removes the entry.
  const isWrongEntry = v => isPlainObject(v)
    && Number.isInteger(v.box) && v.box >= 0 && v.box < MASTERED_BOX
    && Number.isFinite(v.t);

  // Drop single bad entries rather than the whole save, so valid progress survives.
  function keepValid(obj, isValid) {
    return Object.fromEntries(Object.entries(obj).filter(([, value]) => isValid(value)));
  }

  function loadProgress(storage) {
    try {
      const data = JSON.parse(storage.getItem(STORAGE_KEY));
      if (isPlainObject(data) && data.v === 1
        && isPlainObject(data.best) && isPlainObject(data.introSeen) && isPlainObject(data.wrongBook)) {
        return {
          ...data,
          best: keepValid(data.best, isStars),
          introSeen: keepValid(data.introSeen, isIntroSeen),
          wrongBook: keepValid(data.wrongBook, isWrongEntry),
        };
      }
    } catch {
      // unreadable storage or corrupt JSON: start fresh
    }
    return defaultProgress();
  }

  function saveProgress(storage, progress) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(progress));
      return true;
    } catch {
      return false;
    }
  }

  function recordFirstTry(progress, itemId, correct, now) {
    const book = progress.wrongBook;
    if (!correct) {
      book[itemId] = { box: 0, t: now };
    } else if (has(book, itemId)) {
      book[itemId].box += 1;
      if (book[itemId].box >= MASTERED_BOX) delete book[itemId];
    }
  }

  function recordStageResult(progress, stageId, stars) {
    progress.best[stageId] = Math.max(progress.best[stageId] || 0, stars);
  }

  function isStageUnlocked(progress, stageId) {
    return stageId === 1 || (progress.best[stageId - 1] || 0) >= 1;
  }

  // Content can change after a wrong book was saved, so stale ids must be skipped.
  function knownWrongIds(progress, itemsById) {
    return Object.keys(progress.wrongBook).filter(id => has(itemsById, id));
  }

  function buildReviewRound(progress, itemsById, size = 8) {
    const book = progress.wrongBook;
    return knownWrongIds(progress, itemsById)
      .sort((a, b) => book[a].box - book[b].box || book[a].t - book[b].t)
      .slice(0, size)
      .map(id => itemsById[id]);
  }

  function wrongCount(progress, itemsById) {
    return knownWrongIds(progress, itemsById).length;
  }

  return {
    STORAGE_KEY,
    formOf,
    starsFor,
    conceptOf,
    buildRound,
    createRound,
    currentItem,
    isRetry,
    submitAnswer,
    isRoundDone,
    roundScore,
    roundProgress,
    defaultProgress,
    loadProgress,
    saveProgress,
    recordFirstTry,
    recordStageResult,
    isStageUnlocked,
    buildReviewRound,
    wrongCount,
  };
})();

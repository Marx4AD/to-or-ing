// Screens, events and history for the to V / V-ing game.
// Spec: Doc/2026-11-19-to-v-ing-design.md §5. Rules live in logic.js, data in content.js.
// Wrapped in an IIFE so these names stay out of the browser's shared global scope.
(() => {
  'use strict';

  const C = window.TOVING_CONTENT;
  const L = window.TOVING_LOGIC;
  const root = document.getElementById('app');

  const ICONS = { to: '→', ing: '📦', both: '⇄', bare: '' };
  const CHIP_FORMS = { to: 'to', ing: 'ing', both: 'both', prep: 'ing' };
  const STAR_MESSAGES = [
    '還沒過關，沒關係。先看下面的解說，再試一次！（答對 75% 以上就過關）',
    '過關了！把錯的那幾題再看一次。',
    '很棒！只差一點點就全對。',
    '全對！你已經抓到訣竅了！',
  ];
  // Phones fire fast double taps: the second tap must find disabled buttons, never the next screen's.
  const TAP_GUARD_MS = 350;
  const FINAL_STAGE_ID = C.stages[C.stages.length - 1].id;

  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const itemsById = {};
  const stageIdOfItem = {};
  for (const stage of C.stages) {
    for (const item of stage.items) {
      itemsById[item.id] = item;
      stageIdOfItem[item.id] = stage.id;
    }
  }

  const storage = openStorage();
  let progress = L.loadProgress(storage);
  let play = null;   // the round in progress: { mode, stageId | reviewIds, round, streak, q, feedback, locked }
  let intro = null;  // { stageId, index, resume }
  let live = null;   // question-screen nodes patched in place, so the aria-live region announces feedback
  let saveFailed = false; // the last save didn't stick: Home warns that closing the page loses progress

  function openStorage() {
    try {
      const local = window.localStorage;
      if (local) return local;
    } catch {
      // the browser blocks storage (privacy settings, some file:// pages): progress lives only in `progress`
    }
    // Saves fail here, as on a full disk, so Home can say progress won't be kept.
    return { getItem: () => null, setItem: () => { throw new Error('storage unavailable'); } };
  }

  const save = () => { saveFailed = !L.saveProgress(storage, progress); };

  function h(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
      else node.setAttribute(name, value === true ? '' : value);
    }
    node.append(...children.flat(Infinity).filter(c => c !== null && c !== undefined && c !== false && c !== ''));
    return node;
  }

  // Buttons that just appeared ignore taps for a moment, so the second tap of a fast double tap
  // can't answer a question unread, skip the feedback, or act on a screen that just opened.
  // `disabled` rather than a swallowed click: the button reads as inactive and test clicks wait for it.
  function holdButtons(container) {
    const buttons = [...container.querySelectorAll('button:not([disabled])')];
    for (const button of buttons) button.disabled = true;
    setTimeout(() => { for (const button of buttons) button.disabled = false; }, TAP_GUARD_MS);
  }

  function render(screen, title) {
    root.replaceChildren(screen);
    window.scrollTo(0, 0);
    holdButtons(screen);
    title.focus({ preventScroll: true }); // screen readers and keyboards resume at the new screen's title
  }

  // All non-home screens share one history entry above Home: the phone's back button
  // returns Home mid-round instead of leaving the app, and the history never piles up.
  function leaveHome() {
    if (history.state && history.state.toving) return;
    try {
      history.pushState({ toving: true }, '');
    } catch {
      // some embedded pages forbid history changes; the in-app buttons still navigate
    }
  }
  window.addEventListener('popstate', () => showHome());

  function topBar(...rest) {
    return h('div', { class: 'topbar' },
      h('button', { class: 'btn-text', 'data-testid': 'home-button', onclick: () => showHome() }, '← 首頁'),
      rest);
  }

  function slogan() {
    return h('p', { class: 'slogan' },
      h('span', { class: 'pill form-to' }, 'to 往前看 →'), '　', h('span', { class: 'pill form-ing' }, 'ing 看那件事 📦'));
  }

  // "to V" and "V-ing" are the two terms being taught, so a line wrap must never split them.
  const terms = text => text.split(/(to V|V-ing)/).map((part, i) => (i % 2 ? h('span', { class: 'term' }, part) : part));

  function starRow(stars, extraClass = '') {
    return h('span', { class: `stars ${extraClass}`, role: 'img', 'aria-label': `${stars} 顆星` },
      [1, 2, 3].map(n => h('span', { class: n <= stars ? 'star on' : 'star' }, '★')));
  }

  function highlighted(text, part, form) {
    const at = text.indexOf(part);
    return [text.slice(0, at), h('strong', { class: `hl form-${form}` }, part), text.slice(at + part.length)];
  }

  // `fill` takes the place of the blank; the cue (the deciding word) is underlined.
  function sentenceParts(item, fill) {
    const [before, after] = item.sentence.split('___');
    const at = item.cue ? before.lastIndexOf(item.cue) : -1;
    const lead = at < 0 ? [before]
      : [before.slice(0, at), h('u', { class: 'cue' }, item.cue), before.slice(at + item.cue.length)];
    return [lead, fill, after];
  }

  // 「兩個都可以」 has no single completed sentence, so both correct versions are shown.
  function answerSentences(item) {
    const form = L.formOf(item.answer, item.base);
    const fills = form === 'both' ? item.options.filter(o => L.formOf(o, item.base) !== 'both') : [item.answer];
    return fills.map(fill => h('p', { class: 'filled', lang: 'en' },
      sentenceParts(item, h('strong', { class: `hl form-${form}` }, fill))));
  }

  function why(text) {
    return h('p', { class: 'why' }, h('span', { 'aria-hidden': 'true' }, '💡 '), terms(text));
  }

  function exampleRow(ex, form) {
    return h('li', { class: `ex form-${form}` },
      h('span', { class: 'ex-icon', 'aria-hidden': 'true' }, ICONS[form]),
      h('div', { class: 'ex-text' },
        h('p', { class: 'ex-en', lang: 'en' }, highlighted(ex.en, ex.hl, form)),
        h('p', { class: 'ex-zh' }, ex.zh)));
  }

  function chipList(kind) {
    return h('ul', { class: `chips form-${CHIP_FORMS[kind]}`, 'data-chips': kind },
      C.verbs[kind].map(verb => h('li', { class: 'chip' }, h('b', { lang: 'en' }, verb.show || verb.v), h('span', {}, verb.zh))));
  }

  function showHome() {
    play = null;
    intro = null;
    live = null;
    const wrong = L.wrongCount(progress, itemsById);
    const title = h('h1', { tabindex: '-1' }, h('span', { class: 'c-to term' }, 'to V'), ' 還是 ', h('span', { class: 'c-ing term' }, 'V-ing'), '？');
    render(h('section', { class: 'screen', 'data-testid': 'home' },
      h('header', { class: 'hero' },
        title,
        h('p', { class: 'hero-sub' }, '國二英文闖關練習'),
        slogan()),
      saveFailed && h('p', { class: 'save-note', 'data-testid': 'save-warning' }, '進度沒辦法儲存（可能是無痕模式），關掉頁面後會不見。'),
      guide(),
      h('ol', { class: 'stages' }, C.stages.map(stage => stageCard(stage))),
      h('div', { class: 'stack' },
        wrong > 0 && h('button', { class: 'btn', 'data-testid': 'review-button', 'data-count': wrong, onclick: () => startReview() },
          h('span', { 'aria-hidden': 'true' }, '📒'), `錯題本（${wrong} 題）`),
        h('button', { class: 'btn', 'data-testid': 'cheatsheet-button', onclick: () => showCheatsheet() },
          h('span', { 'aria-hidden': 'true' }, '📝'), '口訣小抄')),
      resetBox()), title);
  }

  // The 30-second how-to: open for a first-time visitor, folded once they have started a stage.
  function guide() {
    const fresh = Object.keys(progress.introSeen).length === 0 && Object.keys(progress.best).length === 0;
    return h('details', { class: 'guide card', 'data-testid': 'guide', open: fresh },
      h('summary', {}, h('span', { 'aria-hidden': 'true' }, '📖 '), '怎麼玩？（30 秒看完）'),
      h('ol', { class: 'guide-steps' },
        h('li', {}, '從第 1 關開始。每一關會先看幾張說明卡，看完再答題。'),
        h('li', {}, '答題時看有底線的那個字：它在「往前想去做」→ 選 ', h('span', { class: 'c-to term' }, 'to V'),
          '；在「處理一件事」→ 選 ', h('span', { class: 'c-ing term' }, 'V-ing'), '。'),
        h('li', {}, '答錯沒關係！會告訴你為什麼，那題等一下會再考你一次。'),
        h('li', {}, '第一次就答對 75% 以上就過關，下一關會打開。'),
        h('li', {}, '錯過的題目會收進「錯題本」。有空就點進去練，同一題連續答對兩次就會移出。'),
        h('li', {}, '忘了規則？點「口訣小抄」，或看紙本口訣卡。')),
      h('p', { class: 'guide-tip' }, '一天玩一關就好，大約 5 分鐘。'));
  }

  function stageCard(stage) {
    const unlocked = L.isStageUnlocked(progress, stage.id);
    const stars = progress.best[stage.id] || 0;
    return h('li', {},
      h('button', {
        class: 'stage-card', 'data-testid': `stage-card-${stage.id}`,
        'data-locked': String(!unlocked), 'data-stars': stars, disabled: !unlocked,
        onclick: () => startStage(stage.id),
      },
        h('span', { class: 'stage-num' }, stage.id),
        h('span', {},
          h('span', { class: 'stage-title' }, stage.title),
          h('span', { class: 'stage-sub' }, terms(stage.subtitle))),
        unlocked ? starRow(stars) : h('span', { class: 'lock', role: 'img', 'aria-label': '還沒解鎖' }, '🔒')));
  }

  function resetBox() {
    const box = h('div', { class: 'reset' });
    const ask = () => {
      box.replaceChildren(
        h('p', { class: 'reset-q' }, '確定要清除所有進度嗎？'),
        h('div', { class: 'reset-row' },
          h('button', { class: 'btn btn-danger', 'data-testid': 'reset-confirm', onclick: () => resetProgress() }, '清除'),
          h('button', { class: 'btn', 'data-testid': 'reset-cancel', onclick: () => idle() }, '取消')));
      holdButtons(box);
    };
    const idle = () => box.replaceChildren(
      h('button', { class: 'btn-text', 'data-testid': 'reset-button', onclick: () => ask() }, '重設進度'));
    idle();
    return box;
  }

  function resetProgress() {
    progress = L.defaultProgress();
    save();
    showHome();
  }

  function startStage(stageId) {
    if (progress.introSeen[stageId] === true) startRound(stageId);
    else showIntro(stageId, false);
  }

  // `resume`: opened from 看說明 mid-round, so 開始練習 returns to the same question.
  function showIntro(stageId, resume) {
    intro = { stageId, index: 0, resume };
    showIntroCard();
  }

  function showIntroCard() {
    const stage = C.stages.find(s => s.id === intro.stageId);
    const cards = stage.intro;
    const card = cards[intro.index];
    const isLast = intro.index === cards.length - 1;
    const title = h('h2', { tabindex: '-1' }, terms(card.title));
    leaveHome();
    render(h('section', { class: 'screen', 'data-testid': 'intro' },
      topBar(h('span', { class: 'top-label' }, `第 ${stage.id} 關　${stage.title}`)),
      h('article', { class: 'card intro-card' },
        title,
        h('p', {}, terms(card.body)),
        card.chips && chipList(card.chips),
        card.examples && h('ul', { class: 'examples' }, card.examples.map(ex => exampleRow(ex, ex.form)))),
      h('div', { class: 'dots', role: 'img', 'aria-label': `第 ${intro.index + 1} / ${cards.length} 張` },
        cards.map((_, i) => h('span', { class: i === intro.index ? 'dot on' : 'dot' }))),
      isLast
        ? h('button', { class: 'btn btn-primary', 'data-testid': 'intro-start', onclick: () => onIntroStart() }, '開始練習')
        : h('button', { class: 'btn btn-primary', 'data-testid': 'intro-next', onclick: () => { intro.index += 1; showIntroCard(); } }, '下一張')), title);
  }

  function onIntroStart() {
    progress.introSeen[intro.stageId] = true; // exactly `true`: loadProgress drops any other value
    save();
    if (intro.resume) showQuestion();
    else startRound(intro.stageId);
  }

  function startRound(stageId) {
    beginRound({ mode: 'stage', stageId }, L.buildRound(C.stages, stageId));
  }

  function startReview() {
    const items = L.buildReviewRound(progress, itemsById);
    beginRound({ mode: 'review', reviewIds: items.map(item => item.id) }, items);
  }

  function beginRound(meta, items) {
    play = { ...meta, round: L.createRound(items), streak: 0 };
    nextQuestion();
  }

  function nextQuestion() {
    const { round } = play;
    const { index, length } = L.roundProgress(round);
    // Read before submitAnswer, which advances the round as soon as an option is tapped.
    play.q = { item: L.currentItem(round), retry: L.isRetry(round), index, length };
    play.feedback = null;
    play.locked = false;
    showQuestion();
  }

  // A 錯題本 round has no stage of its own, so 看說明 explains the current item's stage.
  function introStageId() {
    return play.mode === 'stage' ? play.stageId : stageIdOfItem[play.q.item.id];
  }

  function showQuestion() {
    const { item, retry, index, length } = play.q;
    const title = h('span', { class: 'progress', 'data-testid': 'progress', tabindex: '-1' }, `第 ${index} / ${length} 題`);
    const streak = h('span', { class: 'streak' }, `連對 ${play.streak}`);
    const feedback = play.feedback ? feedbackView() : null;
    const answerBox = h('div', { 'aria-live': 'polite' }, feedback || optionsView(item));
    live = { streak, answerBox };
    leaveHome();
    render(h('section', { class: 'screen', 'data-testid': 'question', 'data-item-id': item.id, 'data-retry': String(retry) },
      topBar(title, streak),
      item.hint && h('p', { class: 'hint', 'data-testid': 'hint' }, item.hint),
      h('div', { class: 'card q-card' },
        retry && h('span', { class: 'tag' }, '再試一次'),
        h('p', { class: 'sentence', lang: 'en' },
          sentenceParts(item, [h('span', { class: 'blank' }, '_____'), '\u00a0', h('span', { class: 'base' }, `(${item.base})`)])),
        item.gloss && h('p', { class: 'gloss' }, item.gloss)),
      answerBox,
      h('button', { class: 'btn-text show-intro', 'data-testid': 'show-intro', onclick: () => showIntro(introStageId(), true) },
        h('span', { 'aria-hidden': 'true' }, '📖 '), '看說明')), title);
    // Back from 看說明 on an answered item: render() starts at the top, so bring 「下一題」 back into view as onAnswer does.
    if (feedback) feedback.scrollIntoView({ block: 'nearest' });
  }

  function optionsView(item) {
    return h('div', { class: 'options' }, item.options.map(option => {
      const form = L.formOf(option, item.base);
      return h('button', {
        class: `option form-${form}`, 'data-testid': 'option', 'data-value': option, 'data-form': form,
        onclick: () => onAnswer(option),
      },
        h('span', { class: 'option-icon', 'aria-hidden': 'true' }, ICONS[form]),
        h('span', { lang: form === 'both' ? null : 'en' }, option));
    }));
  }

  function onAnswer(choice) {
    if (play.locked) return;
    play.locked = true;
    const { item } = play.q;
    const outcome = L.submitAnswer(play.round, choice);
    if (outcome.firstTry) {
      L.recordFirstTry(progress, item.id, outcome.correct, Date.now());
      save();
    }
    play.streak = outcome.correct ? play.streak + 1 : 0;
    play.feedback = { ...outcome, choice, last: L.isRoundDone(play.round) };
    live.streak.textContent = `連對 ${play.streak}`;
    const feedback = feedbackView();
    live.answerBox.replaceChildren(feedback);
    holdButtons(feedback);
    feedback.scrollIntoView({ block: 'nearest' }); // on small phones 「下一題」 would sit below the fold
    feedback.querySelector('.fb-title').focus({ preventScroll: true });
  }

  function feedbackView() {
    const { item } = play.q;
    const { correct, requeued, last, choice } = play.feedback;
    const choiceForm = L.formOf(choice, item.base);
    // On a 兩個都可以 item the chosen sentence is fine English; noticing that both work is the lesson.
    const headline = correct ? '答對了！'
      : L.formOf(item.answer, item.base) === 'both' ? '差一點！你選的句子也對，但這題兩個都可以。' : '差一點！';
    return h('div', { class: `feedback ${correct ? 'is-correct' : 'is-wrong'}`, 'data-testid': 'feedback', 'data-correct': String(correct) },
      h('p', { class: 'fb-title', tabindex: '-1' }, h('span', { 'aria-hidden': 'true' }, correct ? '🎉 ' : '💪 '), headline),
      !correct && h('p', { 'data-testid': 'choice' }, '你選的：',
        h('strong', { class: `hl form-${choiceForm}`, lang: choiceForm === 'both' ? null : 'en' }, choice)),
      answerSentences(item),
      h('p', { class: 'fb-zh' }, item.zh),
      why(item.why),
      requeued && h('p', { class: 'fb-again' }, '這題等一下會再出現一次。'),
      h('button', { class: 'btn btn-primary', 'data-testid': 'next', onclick: () => onNext() }, last ? '看結果' : '下一題'));
  }

  function onNext() {
    if (L.isRoundDone(play.round)) showResult(finishRound());
    else nextQuestion();
  }

  function finishRound() {
    const score = L.roundScore(play.round);
    if (play.mode === 'review') {
      return { ...score, mode: 'review', mastered: play.reviewIds.filter(id => !has(progress.wrongBook, id)).length };
    }
    const stars = L.starsFor(score.correct, score.total);
    const firstFinalPass = play.stageId === FINAL_STAGE_ID && stars >= 1 && (progress.best[FINAL_STAGE_ID] || 0) < 1;
    L.recordStageResult(progress, play.stageId, stars);
    save();
    return { ...score, mode: 'stage', stageId: play.stageId, stars, firstFinalPass };
  }

  function showResult(r) {
    const stage = r.mode === 'stage' ? C.stages.find(s => s.id === r.stageId) : null;
    const nextUnlocked = stage !== null && stage.id < FINAL_STAGE_ID && L.isStageUnlocked(progress, stage.id + 1);
    const canReplay = stage !== null || L.wrongCount(progress, itemsById) > 0;
    play = null;
    live = null;
    const title = h('p', { class: 'result-label', tabindex: '-1' }, stage ? `第 ${stage.id} 關　${stage.title}` : '錯題本');
    leaveHome();
    render(h('section', {
      class: 'screen', 'data-testid': 'result', 'data-mode': r.mode,
      'data-stars': stage ? r.stars : null, 'data-correct': r.correct, 'data-total': r.total,
    },
      h('header', { class: 'result-head' },
        title,
        stage ? [
          starRow(r.stars, 'stars-big'),
          h('p', { class: 'result-score' }, `首次答對 ${r.correct} / ${r.total}`),
          h('p', {}, STAR_MESSAGES[r.stars]),
          r.firstFinalPass && h('p', { class: 'result-final' }, '六關全部過關！之後記得常來清錯題本。'),
        ] : [
          h('p', { class: 'result-score' }, `答對 ${r.correct} / ${r.total}`),
          h('p', {}, `熟練、移出錯題本：${r.mastered} 題`),
          h('p', { class: 'result-note' }, '同一題要連續答對兩次，才會移出錯題本。'),
        ]),
      r.missedIds.length > 0 && h('section', { class: 'stack' },
        h('h2', { class: 'misses-title' }, '再看一次'),
        h('ul', { class: 'stack' }, r.missedIds.map(id => h('li', { class: 'card miss' },
          answerSentences(itemsById[id]), why(itemsById[id].why))))),
      h('div', { class: 'stack' },
        nextUnlocked && h('button', { class: 'btn btn-primary', 'data-testid': 'result-next', onclick: () => startStage(stage.id + 1) }, '下一關'),
        canReplay && h('button', {
          class: nextUnlocked ? 'btn' : 'btn btn-primary', 'data-testid': 'result-retry',
          onclick: () => (stage ? startRound(stage.id) : startReview()),
        }, '再玩一次'),
        h('button', { class: 'btn', 'data-testid': 'result-home', onclick: () => showHome() }, '回首頁'))), title);
  }

  function sheetSection(form, title, ...body) {
    return h('section', { class: form ? `card sheet-sec form-${form}` : 'card sheet-sec' }, h('h3', {}, terms(title)), body);
  }

  function story(s, form) {
    return h('div', { class: 'stack' },
      h('p', { class: 'story-title' }, `故事：${s.title}`),
      h('ul', { class: 'examples' }, s.lines.map(line => exampleRow(line, form))));
  }

  function changeRow(verb) {
    return h('div', { class: 'change' },
      h('p', { class: 'c-to' }, h('b', { lang: 'en' }, terms(`→ ${verb.v} to V`)), '：', verb.toZh),
      h('p', { class: 'c-ing' }, h('b', { lang: 'en' }, terms(`📦 ${verb.v} V-ing`)), '：', verb.ingZh));
  }

  function patternRow(verb) {
    const label = verb.show || `${verb.v}＋${verb.form === 'ing' ? 'V-ing' : 'to V'}`;
    return h('p', { class: `c-${verb.form}` }, h('b', { lang: 'en' }, terms(`${ICONS[verb.form]} ${label}`)), '：', verb.zh);
  }

  function showCheatsheet() {
    const { verbs, stories } = C;
    const title = h('h2', { tabindex: '-1' }, '口訣小抄');
    leaveHome();
    render(h('section', { class: 'screen', 'data-testid': 'cheatsheet' },
      topBar(),
      h('header', { class: 'sheet-head' },
        title,
        slogan(),
        h('p', {}, terms('先看空格前面的關鍵字：它在「往前想去做」→ to V；在「處理一件事」→ V-ing'))),
      sheetSection('to', '→ to V｜往前看：還沒做、要去做',
        h('p', {}, 'to 本來就是「往、去」（go to school）'),
        chipList('to'),
        story(stories.to, 'to'),
        h('p', {}, '為了…（目的）也用 to：', h('span', { lang: 'en' }, highlighted('I went to the store to buy milk.', 'to buy', 'to')))),
      sheetSection('ing', '📦 V-ing｜看那件事：把動作打包成一件事',
        h('p', {}, '動名詞＝動詞變名詞'),
        chipList('ing'),
        story(stories.ing, 'ing'),
        h('p', {}, terms('動作當主詞也用 V-ing：'), h('span', { lang: 'en' }, highlighted('Swimming is fun.', 'Swimming', 'ing')))),
      sheetSection('both', '⇄ 兩個都可以（意思差不多）',
        chipList('both'),
        h('p', { lang: 'en' }, highlighted('I like to swim.', 'to swim', 'both'), ' ＝ ', highlighted('I like swimming.', 'swimming', 'both'))),
      sheetSection(null, '意思會變！stop／remember／forget', verbs.change.map(verb => changeRow(verb))),
      sheetSection('ing', '介系詞後面 → 一律 V-ing',
        h('p', {}, terms('介系詞要接名詞，V-ing 就是動作變成的名詞')),
        chipList('prep')),
      sheetSection(null, '最後兩個陷阱', verbs.patterns.map(verb => patternRow(verb))),
      h('a', { class: 'btn', href: '口訣卡.html', target: '_blank', rel: 'noopener' }, '🖨 列印版口訣卡')), title);
  }

  showHome();
})();

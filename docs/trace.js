const SVG_NS = 'http://www.w3.org/2000/svg';
const PROJECT = 'crm-api';
const MAX_HISTORY = 4;
const MAX_DB_ROWS = 3;
const TOPICS = ['Смета', 'Фундамент', 'Отделка', 'Проект дома'];

const OUTCOMES = {
  201: { short: 'создан', mark: '+' },
  200: { short: 'повтор', mark: '↺' },
  409: { short: 'конфликт', mark: '×' },
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgEl(tag, attrs) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function formatKey(index) {
  return `lead-${String(index).padStart(2, '0')}`;
}

function formatSeq(n) {
  return String(n).padStart(2, '0');
}

function makeCodeBadge(status, id) {
  const info = OUTCOMES[status];
  if (!info) {
    return el('span', 'trace__code trace__code--idle', '—');
  }
  const hasId = typeof id === 'number';
  const label = hasId ? `${info.mark} ${status} · #${id}` : `${info.mark} ${status}`;
  return el('span', `trace__code trace__code--${status}`, label);
}

function buildWireSvg(state) {
  const svg = svgEl('svg', {
    class: 'trace__wire',
    viewBox: '0 0 180 44',
    preserveAspectRatio: 'xMidYMid meet',
    'aria-hidden': 'true',
    focusable: 'false',
  });

  if (state === 'idle') {
    svg.append(
      svgEl('line', { x1: 12, y1: 14, x2: 168, y2: 14, class: 'trace__wire-idle' }),
      svgEl('line', { x1: 12, y1: 30, x2: 168, y2: 30, class: 'trace__wire-idle' }),
      svgEl('circle', { cx: 10, cy: 14, r: 3, class: 'trace__wire-idle-node' }),
      svgEl('circle', { cx: 170, cy: 14, r: 3, class: 'trace__wire-idle-node' }),
      svgEl('circle', { cx: 10, cy: 30, r: 3, class: 'trace__wire-idle-node' }),
      svgEl('circle', { cx: 170, cy: 30, r: 3, class: 'trace__wire-idle-node' })
    );
    return svg;
  }

  if (state === '201') {
    svg.append(
      svgEl('line', { x1: 10, y1: 13, x2: 161, y2: 13, class: 'trace__wire-req trace__wire-req--draw' }),
      svgEl('polyline', { points: '155,9 162,13 155,17', class: 'trace__wire-req trace__wire-hit' }),
      svgEl('circle', { cx: 170, cy: 13, r: 4, class: 'trace__wire-node trace__wire-hit' }),
      svgEl('line', { x1: 166, y1: 31, x2: 14, y2: 31, class: 'trace__wire-res trace__wire-res--fade' }),
      svgEl('polyline', { points: '20,27 13,31 20,35', class: 'trace__wire-res trace__wire-res--fade' })
    );
    return svg;
  }

  if (state === '200') {
    svg.append(
      svgEl('line', { x1: 10, y1: 13, x2: 159, y2: 13, class: 'trace__wire-req trace__wire-req--draw' }),
      svgEl('polyline', { points: '153,9 160,13 153,17', class: 'trace__wire-req trace__wire-hit' }),
      svgEl('circle', { cx: 170, cy: 13, r: 4.5, class: 'trace__wire-node trace__wire-hit' }),
      svgEl('circle', { cx: 170, cy: 13, r: 1.5, fill: '#8caaff', class: 'trace__wire-hit' }),
      svgEl('line', { x1: 164, y1: 31, x2: 14, y2: 31, class: 'trace__wire-res trace__wire-res--fade' }),
      svgEl('polyline', { points: '20,27 13,31 20,35', class: 'trace__wire-res trace__wire-res--fade' })
    );
    return svg;
  }

  // 409 conflict: stopped at DB boundary
  svg.append(
    svgEl('line', { x1: 10, y1: 13, x2: 134, y2: 13, class: 'trace__wire-req trace__wire-req--draw' }),
    svgEl('line', { x1: 140, y1: 5, x2: 140, y2: 21, class: 'trace__wire-barrier trace__wire-hit' }),
    svgEl('line', { x1: 146, y1: 10, x2: 152, y2: 16, class: 'trace__wire-barrier trace__wire-hit' }),
    svgEl('line', { x1: 152, y1: 10, x2: 146, y2: 16, class: 'trace__wire-barrier trace__wire-hit' }),
    svgEl('circle', { cx: 170, cy: 13, r: 3.5, class: 'trace__wire-node' }),
    svgEl('line', { x1: 136, y1: 31, x2: 14, y2: 31, class: 'trace__wire-res trace__wire-res--fade' }),
    svgEl('polyline', { points: '20,27 13,31 20,35', class: 'trace__wire-res trace__wire-res--fade' })
  );
  return svg;
}

export function mountTrace(root, submit) {
  if (!(root instanceof Element)) {
    throw new TypeError('mountTrace: root must be an HTML element');
  }
  if (typeof submit !== 'function') {
    throw new TypeError('mountTrace: submit must be a function');
  }

  const state = {
    keyIndex: 1,
    key: formatKey(1),
    baseTopicIndex: 0,
    activeTopicIndex: 0,
    altOffset: 0,
    sentCurrentKey: false,
    seq: 0,
    lastResult: null,
    history: [],
    storedOrder: [],
    storedByKey: new Map(),
  };

  root.replaceChildren();

  const section = el('section', 'trace');
  section.setAttribute('aria-label', 'Схема повторных HTTP-запросов');

  // Header strip
  const head = el('div', 'trace__head');
  const meta = el('div', 'trace__meta');

  const projItem = el('span', 'trace__meta-item');
  projItem.append(el('span', 'trace__label', 'Проект'), el('span', 'trace__value', PROJECT));

  const keyVal = el('span', 'trace__value trace__value--accent', state.key);
  const keyItem = el('span', 'trace__meta-item');
  keyItem.append(el('span', 'trace__label', 'Ключ'), keyVal);

  const topicVal = el('span', 'trace__value', TOPICS[state.activeTopicIndex]);
  const topicItem = el('span', 'trace__meta-item');
  topicItem.append(el('span', 'trace__label', 'Тема'), topicVal);

  meta.append(projItem, keyItem, topicItem);

  const legend = el('ul', 'trace__legend');
  const legendItems = new Map();
  for (const code of [201, 200, 409]) {
    const li = el('li', 'trace__legend-item');
    li.append(
      el('span', `trace__code trace__code--${code}`, String(code)),
      el('span', '', OUTCOMES[code].short)
    );
    legendItems.set(code, li);
    legend.append(li);
  }

  head.append(meta, legend);

  // Stage
  const stage = el('div', 'trace__stage');
  stage.dataset.state = 'idle';

  const grid = el('div', 'trace__grid');

  const clientCol = el('div', 'trace__endpoint');
  const clientKey = el('p', 'trace__client-key', state.key);
  const clientTopic = el('p', 'trace__client-topic', TOPICS[state.activeTopicIndex]);
  clientCol.append(el('p', 'trace__endpoint-title', 'Клиент'), clientKey, clientTopic);

  const channel = el('div', 'trace__channel');
  const reqTag = el('p', 'trace__req-tag', 'POST /leads');
  const wireSlot = el('div', 'trace__wire-slot');
  const resWrap = el('div', 'trace__res-wrap');
  channel.append(reqTag, wireSlot, resWrap);

  const dbCol = el('div', 'trace__endpoint trace__endpoint--db');
  const dbSlot = el('div', 'trace__db-slot');
  dbCol.append(el('p', 'trace__endpoint-title', 'Записи'), dbSlot);

  grid.append(clientCol, channel, dbCol);

  const note = el('p', 'trace__note trace__note--muted');
  note.setAttribute('role', 'status');
  note.setAttribute('aria-live', 'polite');

  stage.append(grid, note);

  // Actions
  const actions = el('div', 'trace__actions');
  actions.setAttribute('role', 'group');
  actions.setAttribute('aria-label', 'Действия с запросом');

  const btnSend = el('button', 'trace__btn trace__btn--primary', 'Отправить');
  const btnRetry = el('button', 'trace__btn', 'Повторить');
  const btnConflict = el('button', 'trace__btn', 'Изменить тему');
  const btnNewKey = el('button', 'trace__btn', 'Новый ключ');

  for (const btn of [btnSend, btnRetry, btnConflict, btnNewKey]) {
    btn.type = 'button';
  }

  actions.append(btnSend, btnRetry, btnConflict, btnNewKey);

  // History
  const historyWrap = el('div', 'trace__history');
  const historyHead = el('div', 'trace__history-head');
  const historyCount = el('span', 'trace__history-count', '0 / 4');
  historyHead.append(el('span', 'trace__label', 'Последние запросы'), historyCount);

  const historySlot = el('div');
  historyWrap.append(historyHead, historySlot);

  section.append(head, stage, actions, historyWrap);
  root.append(section);

  function describeNote() {
    if (!state.lastResult) {
      if (state.keyIndex === 1) {
        return `Отправьте заявку, затем повторите запрос с тем же ключом.`;
      }
      return `Новый ключ ${state.key} готов к отправке.`;
    }
    const { status, id, key } = state.lastResult;
    if (status === 201 && typeof id === 'number') {
      return `201 — создана запись #${id} по ключу ${key}.`;
    }
    if (status === 200 && typeof id === 'number') {
      return `200 — повтор ключа ${key} вернул #${id} без дубля.`;
    }
    if (status === 409) {
      const existing = state.storedByKey.get(key);
      if (existing) {
        return `409 — ключ ${key} занят другой темой. Запись #${existing.id} сохранена.`;
      }
      return `409 — ключ ${key} уже использован с другим содержимым.`;
    }
    return `Ответ ${status || '—'} для ключа ${key}.`;
  }

  function renderDb() {
    dbSlot.replaceChildren();
    if (state.storedOrder.length === 0) {
      dbSlot.append(el('p', 'trace__db-empty', 'пока нет'));
      return;
    }

    const ul = el('ul', 'trace__db-list');
    const visible = state.storedOrder.slice(0, MAX_DB_ROWS);
    for (const key of visible) {
      const rec = state.storedByKey.get(key);
      if (!rec) continue;
      const isCurrent = key === state.key;
      const li = el('li', isCurrent ? 'trace__db-row trace__db-row--current' : 'trace__db-row');
      li.append(
        el('span', 'trace__db-id', `#${rec.id}`),
        el('span', 'trace__db-key', key)
      );
      ul.append(li);
    }
    dbSlot.append(ul);
  }

  function renderHistory() {
    historyCount.textContent = `${state.history.length} / ${MAX_HISTORY}`;
    historySlot.replaceChildren();

    if (state.history.length === 0) {
      historySlot.append(el('p', 'trace__history-empty', 'Запросов ещё не было.'));
      return;
    }

    const list = el('ol', 'trace__list');
    state.history.forEach((item, idx) => {
      const li = el('li', idx === 0 ? 'trace__row trace__row--latest' : 'trace__row');
      const outcome = el('span', 'trace__row-outcome');
      const info = OUTCOMES[item.status];
      if (info) {
        outcome.append(el('span', 'trace__row-meaning', info.short));
      }
      outcome.append(makeCodeBadge(item.status, item.id));

      const topicEl = el('span', 'trace__row-topic', item.topic);
      topicEl.title = item.topic;

      li.append(
        el('span', 'trace__row-seq', formatSeq(item.seq)),
        el('span', 'trace__row-key', item.key),
        topicEl,
        outcome
      );
      list.append(li);
    });

    historySlot.append(list);
  }

  function render(shouldPulse) {
    const activeTopic = TOPICS[state.activeTopicIndex];
    const visualState = state.lastResult && OUTCOMES[state.lastResult.status]
      ? String(state.lastResult.status)
      : 'idle';

    keyVal.textContent = state.key;
    topicVal.textContent = activeTopic;
    clientKey.textContent = state.key;
    clientTopic.textContent = activeTopic;

    for (const [code, li] of legendItems.entries()) {
      li.dataset.active = state.lastResult && state.lastResult.status === code ? 'true' : 'false';
    }

    stage.dataset.state = visualState;
    wireSlot.replaceChildren(buildWireSvg(visualState));

    resWrap.replaceChildren(
      state.lastResult
        ? makeCodeBadge(state.lastResult.status, state.lastResult.id)
        : makeCodeBadge(0, null)
    );

    note.textContent = describeNote();
    note.className = state.lastResult ? 'trace__note' : 'trace__note trace__note--muted';

    btnSend.disabled = state.sentCurrentKey;
    btnSend.classList.toggle('trace__btn--primary', !state.sentCurrentKey);
    btnRetry.disabled = !state.sentCurrentKey;
    btnConflict.disabled = !state.sentCurrentKey;
    btnNewKey.disabled = !state.sentCurrentKey;

    renderDb();
    renderHistory();

    if (shouldPulse) {
      stage.classList.remove('trace__stage--pulse');
      void stage.offsetWidth;
      stage.classList.add('trace__stage--pulse');
    } else {
      stage.classList.remove('trace__stage--pulse');
    }
  }

  function execute(topicIndex) {
    state.activeTopicIndex = topicIndex;
    const topic = TOPICS[topicIndex];
    const res = submit(state.key, PROJECT, topic);
    const status = res && typeof res.status === 'number' ? res.status : 0;
    const id = res && typeof res.id === 'number' ? res.id : null;

    state.seq += 1;
    state.sentCurrentKey = true;

    if ((status === 201 || status === 200) && id !== null) {
      if (!state.storedByKey.has(state.key)) {
        state.storedByKey.set(state.key, { id, topic });
        state.storedOrder.unshift(state.key);
      }
    }

    const entry = { seq: state.seq, key: state.key, topic, status, id };
    state.lastResult = entry;
    state.history = [entry, ...state.history].slice(0, MAX_HISTORY);

    render(true);
  }

  function onSend() {
    if (state.sentCurrentKey) return;
    const wasFocused = document.activeElement === btnSend;
    execute(state.baseTopicIndex);
    if (wasFocused) btnRetry.focus();
  }

  function onRetry() {
    if (!state.sentCurrentKey) return;
    execute(state.baseTopicIndex);
  }

  function onConflict() {
    if (!state.sentCurrentKey) return;
    state.altOffset = (state.altOffset % (TOPICS.length - 1)) + 1;
    const altIndex = (state.baseTopicIndex + state.altOffset) % TOPICS.length;
    execute(altIndex);
  }

  function onNewKey() {
    if (!state.sentCurrentKey) return;
    const wasFocused = document.activeElement === btnNewKey;
    state.keyIndex += 1;
    state.key = formatKey(state.keyIndex);
    state.baseTopicIndex = (state.baseTopicIndex + 1) % TOPICS.length;
    state.activeTopicIndex = state.baseTopicIndex;
    state.altOffset = 0;
    state.sentCurrentKey = false;
    state.lastResult = null;
    render(false);
    if (wasFocused) btnSend.focus();
  }

  btnSend.addEventListener('click', onSend);
  btnRetry.addEventListener('click', onRetry);
  btnConflict.addEventListener('click', onConflict);
  btnNewKey.addEventListener('click', onNewKey);

  render(false);

  return function unmountTrace() {
    btnSend.removeEventListener('click', onSend);
    btnRetry.removeEventListener('click', onRetry);
    btnConflict.removeEventListener('click', onConflict);
    btnNewKey.removeEventListener('click', onNewKey);
    root.replaceChildren();
  };
}

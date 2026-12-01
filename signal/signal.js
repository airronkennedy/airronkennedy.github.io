/* Signal Planet — logic. Vanilla JS, no dependencies, no backend.
   Data: localStorage["airron-signal-v1"] = { v, ideas[], posts[], signals[], actions[] } */
(function () {
  'use strict';

  var KEY = 'airron-signal-v1';
  var TAGS = [
    { id: 'content', label: 'Content idea' },
    { id: 'bot', label: 'Bot feature' },
    { id: 'site', label: 'Website update' },
    { id: 'question', label: 'Question to answer' },
    { id: 'other', label: 'Other' }
  ];
  var TAG = {}; TAGS.forEach(function (t) { TAG[t.id] = t; });
  var STATUSES = ['idea', 'building', 'published', 'shelved'];
  var STATUS_LABEL = { idea: 'Idea', building: 'Building', published: 'Published', shelved: 'Shelved' };
  var STRENGTH = { 1: 'Nice to know', 2: 'Useful', 3: 'High signal' };
  var PREFIX = { content: 'Make a video: ', bot: 'Build: ', site: 'Update site: ', question: 'Answer: ', other: '' };
  var TABS = ['loop', 'ideas', 'posts', 'signals', 'actions'];

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  /* ---------- state ---------- */
  function blank() { return { v: 1, ideas: [], posts: [], signals: [], actions: [] }; }
  function normalize(d) {
    var b = blank();
    ['ideas', 'posts', 'signals', 'actions'].forEach(function (k) {
      b[k] = d && Array.isArray(d[k]) ? d[k].filter(function (x) { return x && typeof x === 'object' && x.id; }) : [];
    });
    return b;
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); return raw ? normalize(JSON.parse(raw)) : blank(); }
    catch (e) { return blank(); }
  }
  var state = load();
  var ui = { tab: 'loop', ideaFilter: 'all', sigFilter: 'all', sigQuery: '', editIdea: null, editPost: null };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { toast('Could not save in this browser (private mode or storage full). Export a backup.'); }
  }
  function commit() { save(); renderAll(); }

  /* ---------- helpers ---------- */
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function isoDaysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dateOf(iso) { return new Date(iso + 'T00:00:00'); }
  function fmtDate(iso) {
    var d = dateOf(iso);
    return isNaN(d) ? '' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  function daysSince(iso) {
    var d = dateOf(iso); if (isNaN(d)) return null;
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((t - d) / 86400000);
  }
  function clip(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; }
  function parseCount(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase().replace(/,/g, '');
    var m = s.match(/^(\d*\.?\d+)\s*([km])?$/);
    if (!m) return 0;
    var n = parseFloat(m[1]);
    if (m[2] === 'k') n *= 1e3;
    if (m[2] === 'm') n *= 1e6;
    return Math.round(n);
  }
  function fmtCount(n) {
    n = n || 0;
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k';
    return String(n);
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { var x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.indexOf('.') > 0 ? x.href : ''; }
    catch (e) { return ''; }
  }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function er(p) { return p.views > 0 ? ((p.likes + p.comments + p.shares) / p.views) * 100 : null; }
  function fmtEr(x) { return x == null ? '–' : (x >= 10 ? x.toFixed(0) : x.toFixed(1)) + '%'; }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function stars(n) { return new Array(n + 1).join('★'); }
  function postLabel(p) { return fmtDate(p.date) + ' · ' + clip(p.title || host(p.url) || 'Post', 32); }

  function h(tag, props) {
    var e = document.createElement(tag);
    for (var k in props || {}) {
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
    return e;
  }
  function add(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(e, x); });
    else e.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function fill(el, nodes) { el.textContent = ''; add(el, nodes); }
  function btn(label, act, id, cls, extra) {
    var props = { type: 'button', 'class': cls || 'mini', 'data-act': act, 'data-id': id, text: label };
    for (var k in extra || {}) props[k] = extra[k];
    return h('button', props);
  }
  function tagChip(id) { var t = TAG[id] || TAG.other; return h('span', { 'class': 'chip', 'data-tag': t.id, text: t.label }); }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------- tabs ---------- */
  function showTab(name, focus) {
    if (TABS.indexOf(name) < 0) name = 'loop';
    ui.tab = name;
    TABS.forEach(function (t) {
      var on = t === name, b = $('#tab-' + t);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      $('#panel-' + t).hidden = !on;
    });
    if (focus) $('#tab-' + name).focus();
    $('#tab-' + name).scrollIntoView({ block: 'nearest', inline: 'center' });
    try { history.replaceState(null, '', '#' + name); } catch (e) { /* file:// etc. */ }
  }

  /* ---------- derived ---------- */
  function openSignals() { return state.signals.filter(function (s) { return !s.actioned; }); }
  function openActions() { return state.actions.filter(function (a) { return !a.done; }); }
  function sortedPosts() { return state.posts.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.created < b.created ? 1 : -1); }); }
  function rankSignals(list) {
    return list.slice().sort(function (a, b) { return (b.strength - a.strength) || (b.created - a.created); });
  }
  function actionOrder(list) {
    return list.slice().sort(function (a, b) { return ((b.pri || 1) - (a.pri || 1)) || (a.created - b.created); });
  }

  /* ---------- render: loop ---------- */
  function renderLoop() {
    var ideasOpen = state.ideas.filter(function (i) { return i.status === 'idea'; }).length;
    var building = state.ideas.filter(function (i) { return i.status === 'building'; }).length;
    var steps = [
      ['Ideas', ideasOpen, 'ideas'], ['Building', building, 'ideas'], ['Published', state.posts.length, 'posts'],
      ['Signals', openSignals().length, 'signals'], ['Next', openActions().length, 'actions']
    ];
    fill($('#loopStrip'), steps.map(function (s) {
      return h('li', null, h('button', { type: 'button', 'data-goto': s[2], 'aria-label': s[0] + ': ' + s[1] },
        h('b', { text: s[1] }), h('span', { text: s[0] })));
    }));

    var posts = sortedPosts();
    var week = posts.filter(function (p) { var d = daysSince(p.date); return d != null && d >= 0 && d < 7; });
    var ers = posts.slice(0, 10).map(er).filter(function (x) { return x != null; });
    var avg = ers.length ? ers.reduce(function (a, b) { return a + b; }, 0) / ers.length : null;
    var last = posts.length ? daysSince(posts[0].date) : null;
    var stats = [
      [last == null ? '–' : last <= 0 ? 'Today' : last + 'd', 'Since last post'],
      [week.length, 'Posts, 7 days'],
      [fmtEr(avg), 'Avg engagement'],
      [openSignals().length, 'Open signals']
    ];
    fill($('#pulse'), stats.map(function (s) { return h('div', { 'class': 'stat' }, h('b', { text: s[0] }), h('span', { text: s[1] })); }));

    var hint = '';
    var unacted = openSignals(), acts = openActions();
    if (!state.ideas.length && !state.posts.length && !state.signals.length) hint = 'Start small: capture one idea, then log the first post it becomes.';
    else if (last != null && last >= 4) hint = 'It has been ' + last + ' days since your last post. Pick an idea marked Building and ship it.';
    else if (unacted.length && !acts.length) hint = unacted.length + ' signal' + (unacted.length > 1 ? 's' : '') + ' with no action yet. Promote the strongest one.';
    else if (!state.ideas.some(function (i) { return i.status === 'idea' || i.status === 'building'; }) && state.posts.length) hint = 'No ideas in play. Mine your signals for the next one.';
    else if (posts.length > 1) {
      var best = posts.filter(function (p) { return er(p) != null; }).sort(function (a, b) { return er(b) - er(a); })[0];
      if (best) hint = 'Best engagement so far: “' + clip(best.title || host(best.url) || 'a post', 40) + '” at ' + fmtEr(er(best)) + '. What made it work?';
    }
    $('#loopHint').textContent = hint;

    fill($('#nextUp'), actionOrder(acts).slice(0, 3).map(actionRow));
    $('#nextUp').setAttribute('data-empty', 'Nothing queued. Turn a signal into an action.');
    $('#sampleBox').hidden = !!(state.ideas.length || state.posts.length || state.signals.length || state.actions.length);
  }

  /* ---------- render: ideas ---------- */
  function renderFilters(el, defs, current, attr) {
    fill(el, defs.map(function (d) {
      var props = { type: 'button', 'aria-pressed': current === d[0] ? 'true' : 'false', text: d[1] };
      props['data-' + attr] = d[0];
      return h('button', props);
    }));
  }
  function renderIdeas() {
    var counts = { all: state.ideas.length };
    STATUSES.forEach(function (s) { counts[s] = state.ideas.filter(function (i) { return i.status === s; }).length; });
    renderFilters($('#ideaFilters'), [['all', 'All ' + counts.all]].concat(STATUSES.map(function (s) { return [s, STATUS_LABEL[s] + ' ' + counts[s]]; })), ui.ideaFilter, 'ifilter');
    var list = state.ideas.filter(function (i) { return ui.ideaFilter === 'all' || i.status === ui.ideaFilter; })
      .sort(function (a, b) { return b.created - a.created; });
    var ul = $('#ideaList');
    ul.setAttribute('data-empty', state.ideas.length ? 'No ideas with this status.' : 'No ideas yet. Capture the first one.');
    fill(ul, list.map(function (i) {
      var posts = state.posts.filter(function (p) { return p.ideaId === i.id; }).length;
      return h('li', { 'class': 'item' },
        h('h3', { text: i.title }),
        i.notes ? h('p', { text: i.notes }) : null,
        h('div', { 'class': 'meta-row' },
          h('button', { type: 'button', 'class': 'chip', 'data-status': i.status, 'data-act': 'cycle-status', 'data-id': i.id, title: 'Tap to change status', text: STATUS_LABEL[i.status] + ' ↻' }),
          i.assist && i.assist !== 'None' ? h('span', { 'class': 'chip', 'data-tag': 'bot', text: i.assist }) : null,
          h('span', { text: fmtDate(i.date) }),
          posts ? h('span', { text: posts + ' post' + (posts > 1 ? 's' : '') }) : null),
        h('div', { 'class': 'btns' },
          btn('Log a post', 'log-post', i.id), btn('Edit', 'edit-idea', i.id), btn('Delete', 'delete-idea', i.id, 'mini del')));
    }));
  }

  /* ---------- render: posts ---------- */
  function renderPosts() {
    var posts = sortedPosts();
    var chart = $('#postChart');
    if (posts.length >= 2) {
      var recent = posts.slice(0, 12).reverse();
      var max = Math.max.apply(null, recent.map(function (p) { return p.views; }).concat([1]));
      fill(chart, [h('div', { 'class': 'chart', role: 'img', 'aria-label': 'Views for the last ' + recent.length + ' posts' },
        recent.map(function (p) { return h('i', { style: 'height:' + Math.max(4, Math.round(p.views / max * 100)) + '%', title: postLabel(p) + ' · ' + fmtCount(p.views) + ' views' }); })),
        h('p', { 'class': 'chart-cap', text: 'Views, last ' + recent.length + ' posts (oldest → newest)' })]);
    } else fill(chart, null);

    var ul = $('#postList');
    ul.setAttribute('data-empty', 'No posts logged yet.');
    fill(ul, posts.map(function (p) {
      var idea = p.ideaId ? byId(state.ideas, p.ideaId) : null;
      var quotes = p.quotes || [];
      return h('li', { 'class': 'item' },
        h('h3', { text: p.title || host(p.url) || 'TikTok post' }),
        h('div', { 'class': 'meta-row' },
          h('span', { text: fmtDate(p.date) }),
          p.url ? h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer', text: 'Open ' + host(p.url) + ' ↗' }) : null,
          idea ? h('span', { 'class': 'chip', text: 'Idea: ' + clip(idea.title, 28) }) : null),
        h('div', { 'class': 'metrics' },
          h('span', null, h('b', { text: fmtCount(p.views) }), ' views'),
          h('span', null, h('b', { text: fmtCount(p.likes) }), ' likes'),
          h('span', null, h('b', { text: fmtCount(p.comments) }), ' comments'),
          h('span', null, h('b', { text: fmtCount(p.shares) }), ' shares'),
          h('span', null, h('b', { text: fmtEr(er(p)) }), ' engagement')),
        p.notes ? h('p', { text: p.notes }) : null,
        quotes.length ? h('ul', { 'class': 'quotes' }, quotes.map(function (q, qi) {
          var sent = state.signals.some(function (s) { return s.postId === p.id && s.text === q; });
          return h('li', null, h('q', { text: q }),
            btn(sent ? 'Sent ✓' : '→ Signal', 'quote-signal', p.id, 'mini', { 'data-i': qi, disabled: sent }));
        })) : null,
        h('div', { 'class': 'btns' }, btn('Edit / update numbers', 'edit-post', p.id), btn('Delete', 'delete-post', p.id, 'mini del')));
    }));
  }

  /* ---------- render: signals ---------- */
  function renderSignals() {
    var defs = [['all', 'All ' + state.signals.length], ['open', 'Open ' + openSignals().length]].concat(TAGS.map(function (t) { return [t.id, t.label]; }));
    renderFilters($('#sigFilters'), defs, ui.sigFilter, 'sfilter');
    var q = ui.sigQuery.toLowerCase();
    var list = rankSignals(state.signals).filter(function (s) {
      if (ui.sigFilter === 'open' && s.actioned) return false;
      if (ui.sigFilter !== 'all' && ui.sigFilter !== 'open' && (s.tags || []).indexOf(ui.sigFilter) < 0) return false;
      return !q || s.text.toLowerCase().indexOf(q) >= 0;
    });
    var ul = $('#sigList');
    ul.setAttribute('data-empty', state.signals.length ? 'No signals match.' : 'No signals yet. Paste the first useful comment or question.');
    fill(ul, list.map(function (s) {
      var post = s.postId ? byId(state.posts, s.postId) : null;
      return h('li', { 'class': 'item' },
        h('p', { text: s.text }),
        h('div', { 'class': 'meta-row' },
          (s.tags || []).map(tagChip),
          h('button', { type: 'button', 'class': 'chip', 'data-act': 'sig-strength', 'data-id': s.id, title: 'Tap to change strength: ' + STRENGTH[s.strength],
            'aria-label': 'Strength ' + STRENGTH[s.strength] + '. Tap to change.' }, h('span', { 'class': 'stars', text: stars(s.strength) })),
          post ? h('span', { 'class': 'src', text: 'from ' + postLabel(post) }) : null,
          s.actioned ? h('span', { 'class': 'chip', 'data-status': 'published', text: 'In actions' }) : null),
        h('div', { 'class': 'btns' },
          s.actioned ? null : btn('→ Action', 'sig-action', s.id),
          (s.tags || []).indexOf('content') >= 0 && !s.ideaId ? btn('→ Idea', 'sig-idea', s.id) : null,
          btn('Delete', 'delete-signal', s.id, 'mini del')));
    }));
  }

  /* ---------- render: actions ---------- */
  function actionRow(a) {
    return h('li', { 'class': 'item' + (a.done ? ' done-item' : '') },
      h('div', { 'class': 'check' },
        h('input', { type: 'checkbox', checked: a.done, 'data-act': 'toggle-action', 'data-id': a.id, 'aria-label': 'Done: ' + a.text }),
        h('div', { 'class': 'txt' }, a.text,
          h('div', { 'class': 'meta-row' }, a.tag ? tagChip(a.tag) : null,
            a.pri > 1 ? h('span', { 'class': 'stars', text: stars(a.pri) }) : null,
            a.signalId ? h('span', { 'class': 'src', text: 'from a signal' }) : null)),
        btn('✕', 'delete-action', a.id, 'mini del', { 'aria-label': 'Delete action' })));
  }
  function renderActions() {
    var open = actionOrder(openActions()), done = state.actions.filter(function (a) { return a.done; });
    $('#actList').setAttribute('data-empty', 'No open actions. Add one, or pull from your signals.');
    fill($('#actList'), open.map(actionRow));
    var sug = rankSignals(openSignals()).slice(0, 5);
    $('#suggestList').setAttribute('data-empty', 'No open signals to suggest.');
    fill($('#suggestList'), sug.map(function (s) {
      return h('li', { 'class': 'item' }, h('div', { 'class': 'check' },
        h('div', { 'class': 'txt' }, clip(s.text, 110),
          h('div', { 'class': 'meta-row' }, (s.tags || []).map(tagChip), h('span', { 'class': 'stars', text: stars(s.strength) }))),
        btn('Add', 'add-suggestion', s.id)));
    }));
    $('#btnPull').hidden = !sug.length;
    $('#doneBox').hidden = !done.length;
    $('#doneLabel').textContent = 'Done (' + done.length + ')';
    fill($('#doneList'), done.sort(function (a, b) { return (b.doneAt || 0) - (a.doneAt || 0); }).map(actionRow));
  }

  function renderCounts() {
    function set(id, n) { $('#count-' + id).textContent = n ? n : ''; }
    set('ideas', state.ideas.filter(function (i) { return i.status === 'idea' || i.status === 'building'; }).length);
    set('posts', state.posts.length);
    set('signals', openSignals().length);
    set('actions', openActions().length);
  }

  function syncSelects() {
    var pi = $('#postIdea'), keepI = pi.value;
    fill(pi, [h('option', { value: '', text: 'None' })].concat(state.ideas.filter(function (i) { return i.status !== 'shelved' || i.id === keepI; })
      .sort(function (a, b) { return b.created - a.created; }).map(function (i) { return h('option', { value: i.id, text: clip(i.title, 40) }); })));
    pi.value = keepI;
    var sp = $('#sigPost'), keepP = sp.value;
    fill(sp, [h('option', { value: '', text: 'None' })].concat(sortedPosts().map(function (p) { return h('option', { value: p.id, text: postLabel(p) }); })));
    sp.value = keepP;
  }

  function renderAll() { renderCounts(); renderLoop(); renderIdeas(); renderPosts(); renderSignals(); renderActions(); syncSelects(); }

  /* ---------- mutations ---------- */
  function addAction(o) {
    state.actions.push({ id: uid(), text: o.text, tag: o.tag || '', pri: o.pri || 1, done: false, created: Date.now(), signalId: o.signalId || '' });
  }
  function actionFromSignal(s) {
    var tag = (s.tags && s.tags[0]) || 'other';
    addAction({ text: (PREFIX[tag] || '') + clip(s.text, 90), tag: tag, pri: s.strength, signalId: s.id });
    s.actioned = true;
  }
  function removeById(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) { list.splice(i, 1); return true; } return false; }

  /* ---------- forms ---------- */
  function resetIdeaForm() {
    ui.editIdea = null; $('#ideaForm').reset();
    $('#ideaFormTitle').textContent = 'Capture an idea'; $('#ideaSubmit').textContent = 'Add idea'; $('#ideaCancel').hidden = true;
  }
  function resetPostForm() {
    ui.editPost = null; $('#postForm').reset(); $('#postDate').value = today();
    $('#postFormTitle').textContent = 'Log a TikTok'; $('#postSubmit').textContent = 'Log post'; $('#postCancel').hidden = true;
  }

  $('#ideaForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var title = $('#ideaTitle').value.trim(); if (!title) return;
    var data = { title: title, notes: $('#ideaNotes').value.trim(), assist: $('#ideaAssist').value };
    if (ui.editIdea) { Object.assign(byId(state.ideas, ui.editIdea), data); toast('Idea updated'); }
    else { state.ideas.push(Object.assign({ id: uid(), status: 'idea', date: today(), created: Date.now() }, data)); toast('Idea captured'); }
    resetIdeaForm(); commit();
  });
  $('#ideaCancel').addEventListener('click', resetIdeaForm);

  $('#postForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var raw = $('#postUrl').value.trim(), url = safeUrl(raw);
    if (raw && !url) { toast('That link does not look valid'); $('#postUrl').focus(); return; }
    var data = {
      url: url, title: $('#postTitle').value.trim(), date: $('#postDate').value || today(), ideaId: $('#postIdea').value,
      views: parseCount($('#postViews').value), likes: parseCount($('#postLikes').value),
      comments: parseCount($('#postComments').value), shares: parseCount($('#postShares').value),
      notes: $('#postNotes').value.trim(),
      quotes: $('#postQuotes').value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean)
    };
    if (!data.url && !data.title && !data.notes) { toast('Add a link, a hook, or a note'); return; }
    if (ui.editPost) { Object.assign(byId(state.posts, ui.editPost), data); toast('Post updated'); }
    else {
      state.posts.push(Object.assign({ id: uid(), created: Date.now() }, data));
      var idea = data.ideaId && byId(state.ideas, data.ideaId);
      if (idea && idea.status !== 'published') { idea.status = 'published'; toast('Post logged · idea marked Published'); } else toast('Post logged');
    }
    resetPostForm(); commit();
  });
  $('#postCancel').addEventListener('click', resetPostForm);

  function buildTagPick() {
    fill($('#sigTags'), TAGS.map(function (t) {
      return h('label', null, h('input', { type: 'checkbox', name: 'tag', value: t.id }), h('span', { text: t.label }));
    }));
  }
  $('#sigForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = $('#sigText').value.trim(); if (!text) return;
    var tags = $$('#sigTags input:checked').map(function (i) { return i.value; });
    state.signals.push({ id: uid(), text: text, tags: tags.length ? tags : ['other'], strength: parseInt($('#sigStrength').value, 10) || 2,
      postId: $('#sigPost').value, actioned: false, ideaId: '', created: Date.now() });
    $('#sigForm').reset(); $('#sigStrength').value = '2'; toast('Signal saved'); commit();
  });
  $('#sigSearch').addEventListener('input', function (e) { ui.sigQuery = e.target.value; renderSignals(); });

  $('#actForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = $('#actText').value.trim(); if (!text) return;
    addAction({ text: text, tag: $('#actTag').value }); $('#actForm').reset(); toast('Action added'); commit();
  });
  fill($('#actTag'), [h('option', { value: '', text: 'No type' })].concat(TAGS.map(function (t) { return h('option', { value: t.id, text: t.label }); })));

  // Ctrl/Cmd+Enter submits from any textarea
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.tagName === 'TEXTAREA' && e.target.form) e.target.form.requestSubmit();
  });

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab],[data-goto],[data-ifilter],[data-sfilter],[data-act]');
    if (!t) return;
    if (t.dataset.tab) return showTab(t.dataset.tab);
    if (t.dataset.goto) return showTab(t.dataset.goto);
    if (t.dataset.ifilter) { ui.ideaFilter = t.dataset.ifilter; return renderIdeas(); }
    if (t.dataset.sfilter) { ui.sigFilter = t.dataset.sfilter; return renderSignals(); }
    var id = t.dataset.id, a = t.dataset.act;
    if (a === 'toggle-action') return;                       // handled on change
    if (a === 'cycle-status') { var i = byId(state.ideas, id); i.status = STATUSES[(STATUSES.indexOf(i.status) + 1) % STATUSES.length]; return commit(); }
    if (a === 'edit-idea') {
      var idea = byId(state.ideas, id); ui.editIdea = id;
      $('#ideaTitle').value = idea.title; $('#ideaNotes').value = idea.notes || ''; $('#ideaAssist').value = idea.assist || 'None';
      $('#ideaFormTitle').textContent = 'Edit idea'; $('#ideaSubmit').textContent = 'Save changes'; $('#ideaCancel').hidden = false;
      $('#ideaTitle').focus(); return $('#ideaForm').scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    if (a === 'delete-idea') { if (confirm('Delete this idea?')) { removeById(state.ideas, id); state.posts.forEach(function (p) { if (p.ideaId === id) p.ideaId = ''; }); commit(); } return; }
    if (a === 'log-post') { showTab('posts'); $('#postIdea').value = id; return $('#postTitle').focus(); }
    if (a === 'edit-post') {
      var p = byId(state.posts, id); ui.editPost = id;
      $('#postUrl').value = p.url || ''; $('#postTitle').value = p.title || ''; $('#postDate').value = p.date; $('#postIdea').value = p.ideaId || '';
      $('#postViews').value = p.views || ''; $('#postLikes').value = p.likes || ''; $('#postComments').value = p.comments || ''; $('#postShares').value = p.shares || '';
      $('#postNotes').value = p.notes || ''; $('#postQuotes').value = (p.quotes || []).join('\n');
      $('#postFormTitle').textContent = 'Update post'; $('#postSubmit').textContent = 'Save changes'; $('#postCancel').hidden = false;
      $('#postViews').focus(); return $('#postForm').scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    if (a === 'delete-post') { if (confirm('Delete this post log?')) { removeById(state.posts, id); state.signals.forEach(function (s) { if (s.postId === id) s.postId = ''; }); commit(); } return; }
    if (a === 'quote-signal') {
      var post = byId(state.posts, id), q = post.quotes[parseInt(t.dataset.i, 10)];
      state.signals.push({ id: uid(), text: q, tags: [q.indexOf('?') >= 0 ? 'question' : 'other'], strength: 2, postId: id, actioned: false, ideaId: '', created: Date.now() });
      toast('Sent to Signals'); return commit();
    }
    if (a === 'sig-strength') { var s = byId(state.signals, id); s.strength = s.strength % 3 + 1; return commit(); }
    if (a === 'sig-action') { actionFromSignal(byId(state.signals, id)); toast('Added to Next Actions'); return commit(); }
    if (a === 'sig-idea') {
      var sg = byId(state.signals, id);
      state.ideas.push({ id: uid(), title: clip(sg.text, 70), notes: sg.text.length > 70 ? sg.text : '', assist: 'None', status: 'idea', date: today(), created: Date.now() });
      sg.ideaId = state.ideas[state.ideas.length - 1].id; toast('Idea created from signal'); return commit();
    }
    if (a === 'delete-signal') { if (confirm('Delete this signal?')) { removeById(state.signals, id); commit(); } return; }
    if (a === 'add-suggestion') { actionFromSignal(byId(state.signals, id)); toast('Added to Next Actions'); return commit(); }
    if (a === 'delete-action') { removeById(state.actions, id); return commit(); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.act === 'toggle-action') {
      var a = byId(state.actions, t.dataset.id); a.done = t.checked; a.doneAt = t.checked ? Date.now() : 0; commit();
    }
  });
  $('#btnPull').addEventListener('click', function () {
    var top = rankSignals(openSignals()).slice(0, 3); top.forEach(actionFromSignal);
    if (top.length) toast('Added ' + top.length + ' action' + (top.length > 1 ? 's' : '')); commit();
  });
  $('#btnClearDone').addEventListener('click', function () { state.actions = state.actions.filter(function (a) { return !a.done; }); commit(); });

  /* tabs: keyboard + hash */
  $('.tabs').addEventListener('keydown', function (e) {
    var i = TABS.indexOf(ui.tab);
    if (e.key === 'ArrowRight') showTab(TABS[(i + 1) % TABS.length], true);
    else if (e.key === 'ArrowLeft') showTab(TABS[(i + TABS.length - 1) % TABS.length], true);
    else if (e.key === 'Home') showTab(TABS[0], true);
    else if (e.key === 'End') showTab(TABS[TABS.length - 1], true);
    else return;
    e.preventDefault();
  });
  window.addEventListener('hashchange', function () { showTab(location.hash.slice(1)); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { state = load(); renderAll(); } });

  /* ---------- tools: brief, export, import, reset, sample ---------- */
  function weeklyBrief() {
    var posts = sortedPosts().filter(function (p) { var d = daysSince(p.date); return d != null && d >= 0 && d < 7; });
    var views = posts.reduce(function (a, p) { return a + p.views; }, 0);
    var ers = posts.map(er).filter(function (x) { return x != null; });
    var avg = ers.length ? ers.reduce(function (a, b) { return a + b; }, 0) / ers.length : null;
    var L = ['# Signal brief · ' + new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }), '',
      '## Last 7 days', '- Posts: ' + posts.length + ' · Views: ' + fmtCount(views) + ' · Avg engagement: ' + fmtEr(avg)];
    posts.forEach(function (p) { L.push('  - ' + postLabel(p) + ' — ' + fmtCount(p.views) + ' views, ' + fmtEr(er(p)) + (p.url ? ' (' + p.url + ')' : '')); });
    L.push('', '## Top open signals');
    var sigs = rankSignals(openSignals()).slice(0, 5);
    if (!sigs.length) L.push('- none');
    sigs.forEach(function (s) { L.push('- [' + stars(s.strength) + '] [' + (s.tags || []).map(function (t) { return TAG[t] ? TAG[t].label : t; }).join(', ') + '] ' + clip(s.text, 200)); });
    L.push('', '## Next actions');
    var acts = actionOrder(openActions()); if (!acts.length) L.push('- none');
    acts.forEach(function (a) { L.push('- [ ] ' + a.text); });
    L.push('', '## Ideas in play');
    var ideas = state.ideas.filter(function (i) { return i.status === 'idea' || i.status === 'building'; }); if (!ideas.length) L.push('- none');
    ideas.forEach(function (i) { L.push('- ' + STATUS_LABEL[i.status] + ': ' + i.title + (i.assist && i.assist !== 'None' ? ' (' + i.assist + ')' : '')); });
    return L.join('\n');
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (err) { rej(err); } ta.remove();
    });
  }
  $('#btnBrief').addEventListener('click', function () {
    copyText(weeklyBrief()).then(function () { toast('Weekly brief copied'); }, function () { toast('Could not copy. Try Export JSON.'); });
  });
  $('#btnExport').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = h('a', { href: URL.createObjectURL(blob), download: 'signal-planet-' + today() + '.json' });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast('Backup downloaded');
  });
  $('#fileImport').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = normalize(JSON.parse(r.result)), n = 0;
        ['ideas', 'posts', 'signals', 'actions'].forEach(function (k) {
          d[k].forEach(function (x) { if (!byId(state[k], x.id)) { state[k].push(x); n++; } });
        });
        toast('Imported ' + n + ' new item' + (n === 1 ? '' : 's')); commit();
      } catch (err) { toast('That file is not a valid Signal Planet export'); }
      e.target.value = '';
    };
    r.readAsText(f);
  });
  $('#btnReset').addEventListener('click', function () {
    if (confirm('Erase all ideas, posts, signals and actions from this browser? Export first if unsure.')) { state = blank(); resetIdeaForm(); resetPostForm(); commit(); toast('Reset'); }
  });
  $('#btnSample').addEventListener('click', function () {
    var t = Date.now(), i1 = uid(), i2 = uid(), p1 = uid(), p2 = uid(), s1 = uid(), s2 = uid();
    state.ideas.push(
      { id: i1, title: 'Bot that turns my sketches into 10-second loops', notes: 'Discord command → render → post to TikTok', assist: 'Discord bot', status: 'published', date: isoDaysAgo(6), created: t - 6e5 },
      { id: i2, title: 'Behind the scenes: how the bot picks a theme', notes: 'Screen record + voiceover', assist: 'AI-assisted', status: 'building', date: isoDaysAgo(2), created: t - 3e5 });
    state.posts.push(
      { id: p1, url: 'https://www.tiktok.com/@example/video/1', title: 'Sketch → loop in one command', date: isoDaysAgo(5), ideaId: i1, views: 4200, likes: 380, comments: 41, shares: 22,
        notes: 'Strong first 2s, dropped at the reveal.', quotes: ['Can it do pixel art?', 'Is the bot public?'], created: t - 5e5 },
      { id: p2, url: 'https://www.tiktok.com/@example/video/2', title: 'Bot fail compilation', date: isoDaysAgo(1), ideaId: '', views: 9800, likes: 910, comments: 120, shares: 85,
        notes: 'Best post this week. Comments loved the chaos.', quotes: ['Make a part 2 with the worst outputs'], created: t - 2e5 });
    state.signals.push(
      { id: s1, text: 'Is the bot public? I want to try it on my server.', tags: ['bot', 'question'], strength: 3, postId: p1, actioned: false, ideaId: '', created: t - 4e5 },
      { id: s2, text: 'Make a part 2 with the worst outputs', tags: ['content'], strength: 3, postId: p2, actioned: false, ideaId: '', created: t - 1e5 });
    state.actions.push({ id: uid(), text: 'Write a short "how to invite the bot" page for the site', tag: 'site', pri: 2, done: false, created: t - 9e4, signalId: '' });
    toast('Sample data loaded'); commit();
  });

  /* ---------- starfield ---------- */
  (function () {
    var c = $('#stars'), x = c.getContext('2d'), stars = [], w = 0, hh = 0, last = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(t) {
      x.clearRect(0, 0, w, hh); x.fillStyle = '#fff';
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        x.globalAlpha = reduce ? 0.55 : Math.max(0.05, 0.35 + 0.45 * Math.sin(t / 1000 * s.s + s.p));
        x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill();
      }
    }
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 2);
      w = c.width = innerWidth * d; hh = c.height = innerHeight * d;
      var n = Math.min(220, Math.round(innerWidth * innerHeight / 9000)); stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * w, y: Math.random() * hh, r: (Math.random() * 1.1 + 0.3) * d, p: Math.random() * 6.28, s: 0.4 + Math.random() * 1.2 });
      draw(0);
    }
    function loop(t) { if (t - last > 60) { last = t; draw(t); } requestAnimationFrame(loop); }
    if (!c.getContext) return;
    size(); addEventListener('resize', size);
    if (!reduce) requestAnimationFrame(loop);
  })();

  /* ---------- boot ---------- */
  buildTagPick();
  resetPostForm();
  renderAll();
  showTab(location.hash.slice(1) || 'loop');
})();

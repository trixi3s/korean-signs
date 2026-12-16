(function (root) {
  'use strict';
  const DAY = 86400000;
  const clone = value => JSON.parse(JSON.stringify(value));
  const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  function initialState(timezone) {
    return { version: 1, onboarded: false, route: 'welcome', category: 'all', listCategory: 'all', settings: { sound: false, haptics: true, reduceMotion: false, timezone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul', research: false, consentAt: null, consentId: null }, progress: {}, ratings: [], sessions: [], current: null, events: [] };
  }
  function studyDay(time, timezone) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(time));
    return ['year', 'month', 'day'].map(type => parts.find(p => p.type === type).value).join('-');
  }
  function nextProgress(before, outcome, time, timezone) {
    const p = before ? clone(before) : { stage: 0, due: null, lastDay: null };
    const day = studyDay(time, timezone);
    if (outcome === 'unknown') { p.stage = 0; p.due = time + 600000; p.lastDay = null; }
    else if (outcome === 'assisted') { p.stage = Math.min(p.stage, 1); p.due = time + DAY; p.lastDay = null; }
    else if (outcome === 'known' && p.lastDay !== day) { p.stage = Math.min(p.stage + 1, 5); p.due = time + [0, 1, 3, 7, 14, 30][p.stage] * DAY; p.lastDay = day; }
    else if (outcome !== 'known') throw new Error('Invalid outcome');
    p.lastRating = outcome; p.updated = time;
    return p;
  }
  function candidates(state, items, category, time) {
    const filtered = items.filter(i => category === 'all' || i.category === category);
    const due = filtered.filter(i => state.progress[i.id] && state.progress[i.id].due <= time).sort((a, b) => state.progress[a.id].due - state.progress[b.id].due || a.id.localeCompare(b.id));
    const fresh = filtered.filter(i => !state.progress[i.id]);
    const selectedDue = due.slice(0, 6), selectedFresh = fresh.slice(0, 4);
    let remaining = 10 - selectedDue.length - selectedFresh.length;
    selectedDue.push(...due.slice(6, 6 + remaining));
    remaining = 10 - selectedDue.length - selectedFresh.length;
    selectedFresh.push(...fresh.slice(4, 4 + remaining));
    return { due, fresh, queue: [...selectedDue, ...selectedFresh], reviewCount: selectedDue.length, newCount: selectedFresh.length };
  }
  function currentSession(state) { return state.sessions.find(s => s.id === state.current) || null; }
  function totals(session) {
    const valid = session.entries.filter(e => !e.skipped);
    return { total: valid.length, done: valid.filter(e => e.outcome).length, known: valid.filter(e => e.outcome === 'known').length, assisted: valid.filter(e => e.outcome === 'assisted').length, unknown: valid.filter(e => e.outcome === 'unknown').length, skipped: session.entries.length - valid.length };
  }
  function event(state, name, properties, time) {
    if (!state.settings.research) return;
    const now = time || Date.now();
    state.events = state.events.filter(e => Date.parse(e.occurred_at) >= now - 30 * DAY);
    state.events.push({ event_id: uid(), schema_version: 1, consent_epoch_id: state.settings.consentId, event_name: name, occurred_at: new Date(now).toISOString(), properties: properties || {} });
    if (state.events.length > 10000) state.events.splice(0, state.events.length - 10000);
  }
  function createSession(state, ids, category, time, kind, parent) {
    if (!ids.length) throw new Error('No eligible signs');
    const old = currentSession(state);
    if (old && old.status === 'active') throw new Error('Resume or end the existing session');
    if (old) old.undoIndex = null;
    const session = { id: uid(), kind: kind || 'basic', parent: parent || null, category, created: time, status: 'active', index: 0, revision: 0, completed: null, undoIndex: null, rewardShownAt: null, activeMs: 0, entries: ids.map(id => ({ id, pid: uid(), meaning: false, audio: false, outcome: null, ratingId: null, skipped: false })) };
    state.sessions.push(session); state.current = session.id; state.route = 'card';
    event(state, 'session_started', { session_id: session.id, kind: session.kind, count: ids.length, category }, time);
    return session;
  }
  function complete(state, session, time) {
    if (session.status === 'completed') return;
    const counts = totals(session);
    if (!counts.total) { session.status = 'error'; state.route = 'card'; return; }
    session.status = 'completed'; session.completed = time; session.revision += 1; state.route = 'summary';
    event(state, 'session_completed', { session_id: session.id, kind: session.kind, completion_revision: session.revision, ...counts, degraded: counts.skipped > 0, active_duration_ms: session.activeMs }, time);
  }
  function advance(state, session, time) {
    const next = session.entries.findIndex((e, index) => index > session.index && !e.outcome && !e.skipped);
    if (next < 0) complete(state, session, time);
    else { session.index = next; state.route = 'card'; }
  }
  function rate(state, direction, time) {
    if (direction !== 'left' && direction !== 'right') throw new Error('Invalid direction');
    const session = currentSession(state);
    if (!session || session.status !== 'active') throw new Error('No active session');
    const entry = session.entries[session.index];
    if (entry.outcome || entry.skipped) return false;
    const outcome = direction === 'left' ? 'unknown' : (entry.meaning || entry.audio ? 'assisted' : 'known');
    const before = state.progress[entry.id] ? clone(state.progress[entry.id]) : null;
    const after = nextProgress(before, outcome, time, state.settings.timezone);
    const rating = { id: uid(), pid: entry.pid, sessionId: session.id, itemId: entry.id, outcome, hint: entry.meaning || entry.audio, time, day: studyDay(time, state.settings.timezone), before, after: clone(after), reverted: null };
    state.progress[entry.id] = after; state.ratings.push(rating);
    entry.outcome = outcome; entry.ratingId = rating.id; session.undoIndex = session.index;
    event(state, 'card_rated', { session_id: session.id, presentation_id: entry.pid, item_id: entry.id, rating_id: rating.id, outcome, hint_used: rating.hint }, time);
    if (outcome === 'unknown') { entry.meaning = true; state.route = 'card'; }
    else advance(state, session, time);
    return true;
  }
  function undo(state, time) {
    const session = currentSession(state);
    if (!session || session.undoIndex === null) return false;
    const index = session.undoIndex, entry = session.entries[index];
    const rating = state.ratings.find(r => r.id === entry.ratingId && !r.reverted);
    if (!rating) return false;
    if (rating.before) state.progress[entry.id] = clone(rating.before); else delete state.progress[entry.id];
    rating.reverted = time;
    event(state, 'rating_undone', { session_id: session.id, rating_id: rating.id, presentation_id: entry.pid }, time);
    if (session.status === 'completed') event(state, 'session_reopened', { session_id: session.id, cancelled_completion_revision: session.revision, rating_id: rating.id }, time);
    entry.outcome = null; entry.ratingId = null;
    session.index = index; session.status = 'active'; session.completed = null; session.undoIndex = null; state.route = 'card';
    return true;
  }
  function skip(state, time) {
    const session = currentSession(state), entry = session && session.entries[session.index];
    if (!entry || entry.outcome) return false;
    entry.skipped = true; event(state, 'content_error', { session_id: session.id, item_id: entry.id, code: 'photo_unavailable' }, time); advance(state, session, time); return true;
  }
  function leaveSummary(state) { const session = currentSession(state); if (session && session.status !== 'active') { session.undoIndex = null; state.current = null; } }
  function abandon(state, time) { const session = currentSession(state); if (!session) return; session.status = 'abandoned'; session.undoIndex = null; event(state, 'session_abandoned', { session_id: session.id, kind: session.kind, done: totals(session).done }, time); state.current = null; state.route = 'home'; }
  function studyDays(state) { return new Set(state.ratings.filter(r => !r.reverted).map(r => r.day)).size; }
  function collectionStatus(state, id) {
    const progress = state.progress[id];
    if (!progress) return null;
    // Reuse the existing v1 record. Right swipes after hints remain Known in
    // the collection, while their shorter review interval stays unchanged.
    let outcome = progress.lastRating;
    if (!['known', 'assisted', 'unknown'].includes(outcome)) {
      const ratings = state.ratings.filter(r => r.itemId === id && !r.reverted);
      const latest = ratings.reduce((last, r) => !last || r.time >= last.time ? r : last, null);
      outcome = latest?.outcome;
    }
    if (outcome === 'unknown') return 'review';
    if (outcome === 'known' || outcome === 'assisted') return 'known';
    // Older snapshots without a response field still retain their learning stage.
    return progress.stage > 0 ? 'known' : 'review';
  }
  function collectionCounts(state, items) {
    const unique = [...new Set(items.map(item => item.id))];
    const statuses = unique.map(id => collectionStatus(state, id)).filter(Boolean);
    return { seen: statuses.length, known: statuses.filter(status => status === 'known').length, review: statuses.filter(status => status === 'review').length };
  }
  const api = { DAY, clone, uid, initialState, studyDay, nextProgress, candidates, currentSession, totals, event, createSession, complete, advance, rate, undo, skip, leaveSummary, abandon, studyDays, collectionStatus, collectionCounts };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.KoreanSignsDomain = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

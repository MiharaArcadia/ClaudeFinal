/* Pure game logic, shares the same implementation with the automated tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FNCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const ROUND_SIZE = 8, MIN_TRUE = 2, MAX_TRUE = 4;
  const STORAGE_KEY = 'fakenews.storyPool.v1';
  const SCORE_KEY = 'fakenews.highscore.v1';
  const isText = value => typeof value === 'string' && value.trim().length > 0;
  const isHttp = value => { try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; } };
  const isMediaPath = value => isText(value) && (isHttp(value) || /^(?:\.\/)?assets\/[\w./ -]+$/i.test(value)) && !/(?:^|\/)\.\.(?:\/|$)/.test(value);
  function validateStories(pool) {
    const errors = [], warnings = [];
    if (!Array.isArray(pool)) return {valid:false, errors:['Der Fragenpool muss ein Array sein.'], warnings};
    const seen = new Set();
    pool.forEach((s, index) => {
      const label = `Story ${index + 1}`;
      if (!s || typeof s !== 'object') { errors.push(`${label}: ungültiger Eintrag.`); return; }
      if (!isText(s.id) || !/^[a-zA-Z0-9_-]+$/.test(s.id) || seen.has(s.id)) errors.push(`${label}: ID fehlt, ist ungültig oder doppelt.`);
      else seen.add(s.id);
      for (const field of ['title','category','context','explanation']) if (!isText(s[field])) errors.push(`${label}: Feld ${field} fehlt.`);
      if (!Number.isInteger(s.year) || s.year < 1800 || s.year > 2100) errors.push(`${label}: Jahr ist ungültig.`);
      if (typeof s.truth !== 'boolean') errors.push(`${label}: Wahrheitswert muss true oder false sein.`);
      if (!s.source || !isText(s.source.name) || !isHttp(s.source.url)) errors.push(`${label}: Quellenname oder gültiger HTTP(S)-Link fehlt.`);
      if (s.media) {
        if (!['image','video'].includes(s.media.type) || !isMediaPath(s.media.src)) errors.push(`${label}: Medium oder Medienpfad ist ungültig.`);
        if (!isText(s.media.alt) || !isText(s.media.label) || !isText(s.media.credit)) errors.push(`${label}: Medienbeschreibung, Kennzeichnung oder Urheberangabe fehlt.`);
        if (s.media.poster && !isMediaPath(s.media.poster)) errors.push(`${label}: Vorschaubild-Pfad ungültig.`);
        if (s.media.licenseUrl && !isHttp(s.media.licenseUrl)) errors.push(`${label}: Lizenzlink ungültig.`);
        if (s.media.originalUrl && !isHttp(s.media.originalUrl)) errors.push(`${label}: Original-Link ungültig.`);
      }
    });
    const trueCount = pool.filter(s => s?.truth === true).length;
    const fakeCount = pool.filter(s => s?.truth === false).length;
    const mediaCount = pool.filter(s => s?.media).length;
    if (trueCount < MAX_TRUE || fakeCount < ROUND_SIZE - MIN_TRUE) errors.push('Für den Randomizer werden mindestens 4 True- und 6 Fake-Storys benötigt.');
    if (pool.length !== 40 || trueCount !== 10 || fakeCount !== 30) warnings.push(`Aktuell ${pool.length} Storys (${trueCount} True, ${fakeCount} Fake). Das Projektziel ist 40 (10 True, 30 Fake).`);
    if (mediaCount < 1) warnings.push('Keine Bild- oder Video-Story vorhanden.');
    return {valid:errors.length === 0, errors, warnings, count:pool.length, trueCount, fakeCount, mediaCount};
  }
  function shuffle(items, random = Math.random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
    return result;
  }
  function createRound(pool, random = Math.random) {
    const validation = validateStories(pool);
    if (!validation.valid) throw new Error(validation.errors.join(' '));
    const truePool = pool.filter(s => s.truth), fakePool = pool.filter(s => !s.truth);
    const trueCount = MIN_TRUE + Math.floor(random() * (MAX_TRUE - MIN_TRUE + 1));
    const result = [...shuffle(truePool, random).slice(0, trueCount), ...shuffle(fakePool, random).slice(0, ROUND_SIZE-trueCount)];
    // At least one multimedia question when media exists; replacement preserves truth quota.
    if (!result.some(s => s.media)) {
      const options = pool.filter(s => s.media && !result.some(r => r.id === s.id) && result.some(r => r.truth === s.truth));
      if (options.length) { const choice = shuffle(options, random)[0]; const candidates = result.map((r,i) => r.truth === choice.truth ? i : -1).filter(i => i >= 0); result[candidates[Math.floor(random()*candidates.length)]] = choice; }
    }
    return shuffle(result, random);
  }
  function readPool(defaultPool, storage) {
    try { const json = storage?.getItem(STORAGE_KEY); if (json) { const draft = JSON.parse(json); if (validateStories(draft).valid) return draft; } } catch { /* local browser storage may be unavailable */ }
    return defaultPool;
  }
  function savePool(pool, storage) { const validation=validateStories(pool); if (!validation.valid) throw new Error(validation.errors.join(' ')); storage.setItem(STORAGE_KEY, JSON.stringify(pool)); }
  function getHighscore(storage) { try { return Math.min(8, Math.max(0, Number(storage?.getItem(SCORE_KEY)) || 0)); } catch { return 0; } }
  function saveHighscore(score, storage) { try { const best=Math.max(score,getHighscore(storage)); storage?.setItem(SCORE_KEY,String(best)); return best; } catch { return score; } }
  function getStorage() { try { return window.localStorage; } catch { return null; } }
  return {ROUND_SIZE, MIN_TRUE, MAX_TRUE, STORAGE_KEY, SCORE_KEY, validateStories, shuffle, createRound, readPool, savePool, getHighscore, saveHighscore, getStorage, isHttp, isMediaPath};
});

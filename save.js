// The one door to Colson's saved Xeno progress: every localStorage read and write in Xeno
// goes through here, so a change can't quietly wipe his creature.
//   import { Save } from './save.js';   Save.json('pet', null)   Save.set('pet', {...})
// Rules for changing saved data:
//   - Add a new key to KEYS below. Names not listed here are refused (logged, nothing written).
//   - Never change what an existing key holds in place. Bump SCHEMA and add a step to MIGRATE. Before any migration
//     runs, every xeno:* value is copied to 'xeno:backup'.
//   - Three guards look after the creature. An old tab never saves over newer progress: it loads again (stale). A save that can't be read is put
//     aside in 'xeno:damaged' and the last good copy, 'xeno:good', takes its place (mend); that copy is made every time the game opens. And
//     Save.trouble says what is wrong, for the start screen and the tip card.
//   - Test flags must not write saves: any flag in TEST_FLAGS turns every write off.
//   - Dev mode (?dev=1, dev.js) plays on a second set of keys, 'xeno-dev:...', so it can write as much as it likes. Only Real at the
//     bottom reaches Colson's own save from there.
// The hub page (hyphen8d.github.io/xr/, same origin) reads 'xeno:pet' directly to show his creature's stage on its tile.
export const KEYS = {
  pet: 'xeno:pet',     // { born: ms, stage: 1-4, together: days that counted (care.js), counted: 'YYYY-MM-DD' the last one, light: { food, left: 0-1 } | null, bud: 0-2 fetches of light in the crystal on its tail, budOf: its food, foundOn: 'YYYY-MM-DD', roseOn: same, for the heart crystal (heart.js), digOn + digs: that day's finds (dig.js), crystals, jar: 'ybh...' what each one that is left looks like (jar.js), meals: ['gold' | 'blue' | 'pink', ...] last 10, fav: zone, favFound, fetches, day: 'YYYY-MM-DD', days, dayPet, dayFetch, tricks: { spin: good tries, jump, lie, roll } what it has learned (tricks.js), seen: ms }. points, belly and bellyAt are left over from schema 1
  hints: 'xeno:hints', // { name: true } hints he has already followed, so they don't come back, and names he was told (words.js): 'word-crystal'
  sound: 'xeno:sound', // { muted } settings
  own: 'xeno:own',     // { spent, bank, items: [ids in own.js CATALOG], worn: { hat, neck, skin }, free, job, jobN, toys: ['disc'], wish: { id, n, done: 'YYYY-MM-DD' } | null, wishes, swapped: true if schema 5 traded old gear in }. Crystals left = pet.crystals - spent. items also holds the things for his bunk (GOODS)
  bunk: 'xeno:bunk',   // { in: { bed, lamp, shelf, hook, frame: id of the thing out in that place }, lit: is the lamp on, pic: the picture of Xeno in the frame, a small JPEG as a data URL | null } (bunk.js)
};
const REAL = { ...KEYS }; // his own save, also in dev mode
export const TEST_FLAGS = ['stage', 'egg', 'fast', 'away', 'days', 'maker'];
const Q = new URLSearchParams(location.search);
export const testing = TEST_FLAGS.some(f => Q.has(f));
export const DEV = Q.has('dev'); if (DEV) for (const k in KEYS) KEYS[k] = KEYS[k].replace('xeno:', 'xeno-dev:');
export const SCHEMA = 5;
const SCHEMA_KEY = DEV ? 'xeno-dev:schema' : 'xeno:schema', BACKUP_KEY = DEV ? 'xeno-dev:backup' : 'xeno:backup', MIGRATE = {
  1: () => {}, // the first layout: nothing to convert
  2: () => { // growth by days together instead of points: the creature keeps its stage and its days count on from there
    const p = JSON.parse(ls.getItem(KEYS.pet) || 'null'); if (p && p.together == null) ls.setItem(KEYS.pet, JSON.stringify({ ...p, together: [0, 3, 9, 20][p.stage - 1] || 0, counted: '', light: null, foundOn: '' }));
  },
  3: () => { // growing takes longer now (it was a Cub after 3 days and a Prowler after 9): the creature keeps its days and how far it had grown, and goes on from there
    const p = JSON.parse(ls.getItem(KEYS.pet) || 'null'), old = [0, 3, 9, 20]; if (!p || p.from) return;
    const a = old[p.stage - 1] || 0, b = old[p.stage] ?? a + 20, day = Math.max(p.together || 0, a); ls.setItem(KEYS.pet, JSON.stringify({ ...p, together: day, from: { stage: p.stage, day, p: Math.min(1, (day - a) / (b - a)) } }));
  },
  4: () => { // the bunk's window and the Ember Lamp are gone: whoever made something for the window, or that lamp, gets the crystals back
    const o = JSON.parse(ls.getItem(KEYS.own) || 'null'), b = JSON.parse(ls.getItem(KEYS.bunk) || 'null'), paid = { comets: 12, icemoon: 15, emberlamp: 8 };
    if (o?.items?.some(id => paid[id])) ls.setItem(KEYS.own, JSON.stringify({ ...o, items: o.items.filter(id => !paid[id]), spent: Math.max(0, (o.spent || 0) - o.items.reduce((n, id) => n + (paid[id] || 0), 0)) }));
    if (b?.in) { delete b.in.dial; if (b.in.lamp === 'emberlamp') { if (o?.items?.includes('tidelamp')) b.in.lamp = 'tidelamp'; else delete b.in.lamp; } ls.setItem(KEYS.bunk, JSON.stringify(b)); }
  },
  5: () => { // the first hats and skins made way for new ones: what he paid for them comes back, and whoever had made the free hat gets the new headband free
    const o = JSON.parse(ls.getItem(KEYS.own) || 'null'), paid = { goggles: 5, cap: 8, reef: 8, ember: 12 }, old = (o?.items || []).filter(id => paid[id]); if (!old.length) return;
    const gift = o.free ? null : old.find(id => id === 'cap' || id === 'goggles'), worn = { ...o.worn }; for (const k in worn) if (paid[worn[k]]) worn[k] = null;
    ls.setItem(KEYS.own, JSON.stringify({ ...o, items: o.items.filter(id => !paid[id]), worn, free: gift ? 1 : o.free, spent: Math.max(0, (o.spent || 0) - old.reduce((n, id) => n + (id === gift ? 0 : paid[id]), 0)), swapped: true }));
  },
};
const PARTS = ['pet', 'hints', 'own', 'bunk'], GOOD_KEY = DEV ? 'xeno-dev:good' : 'xeno:good', DAMAGED_KEY = DEV ? 'xeno-dev:damaged' : 'xeno:damaged';
const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
const full = (n) => { const k = KEYS[n]; if (!k) console.error(`save.js: unknown save key "${n}" (add it to KEYS)`); return k; };
export const Save = {
  testing,
  get trouble() { return trouble; }, onFail: null, // 'restored': the last good copy is in use;  'lost': there was no good copy;  'full': nothing is being saved. onFail() at every save that didn't work
  json(n, fallback = null) { const k = full(n); if (!k || !ls) return fallback; try { const v = known[k] = ls.getItem(k); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
  set(n, v) { const k = full(n); if (!k || testing) return; if (stale) { old(); return; } if (!ls || locked) { fail(); return; }
    try { const now = ls.getItem(k), s = JSON.stringify(v); if (PARTS.includes(n) && k in known && now !== null && now !== known[k]) { old(); return; } ls.setItem(k, s); known[k] = s; if (trouble === 'full') trouble = null; } catch (e) { fail(); }
  },
};
// ---- an old tab: another one has saved since this one read or wrote. It saves nothing from then on, and loads again as soon as he is looking at it
const known = {}; let stale = false, locked = false, trouble = ls || testing ? null : 'full';
function fail() { trouble = 'full'; Save.onFail?.(); }
function old() { stale = true; if (!document.hidden && document.hasFocus()) location.reload(); }
function check() { if (!ls || testing) return; if (!stale) stale = PARTS.some(p => { const v = ls.getItem(KEYS[p]); return KEYS[p] in known && v !== null && v !== known[KEYS[p]]; }); if (stale && !document.hidden) location.reload(); }
addEventListener('storage', (e) => { if (!testing && PARTS.some(p => KEYS[p] === e.key) && e.newValue !== known[e.key]) stale = true; }); // no reload yet: the other tab may save every few seconds
addEventListener('visibilitychange', check); addEventListener('focus', check); addEventListener('pageshow', (e) => { if (e.persisted) check(); }); addEventListener('pointerdown', () => { if (stale) location.reload(); }, true);
// ---- a damaged save
const list = (v) => v == null || Array.isArray(v), FORM = { pet: (o) => [1, 2, 3, 4].includes(o.stage), own: (o) => list(o.items) && list(o.toys) };
const reads = (p, v) => { try { const o = JSON.parse(v); return o === null || (typeof o === 'object' && !Array.isArray(o) && (FORM[p]?.(o) ?? true)); } catch (e) { return false; } };
const parts = () => { const data = {}; for (const p of PARTS) { const v = ls.getItem(KEYS[p]); if (v !== null) data[p] = v; } return { at: new Date().toISOString(), schema: ls.getItem(SCHEMA_KEY), data }; };
const read = (k) => { try { return JSON.parse(ls.getItem(k)); } catch (e) { return null; } };
function mend() { // before anything reads the save: what can't be read goes aside first, then the last good copy comes back
  if (!ls || testing) return; const now = parts(), bad = Object.keys(now.data).filter(p => !reads(p, now.data[p])); if (!bad.length) return;
  try {
    const was = read(DAMAGED_KEY); ls.setItem(DAMAGED_KEY, JSON.stringify([now, ...(Array.isArray(was) ? was : [])].slice(0, 3)));
    const good = read(GOOD_KEY), all = !!good?.data?.pet && (bad.includes('pet') || good.schema !== now.schema); // what he owns and what it cost belong to the creature, so they come back together
    for (const p of all ? PARTS : bad) { const v = good?.data?.[p]; if (v == null) ls.removeItem(KEYS[p]); else ls.setItem(KEYS[p], v); } if (all && good.schema !== null) ls.setItem(SCHEMA_KEY, good.schema);
    if (bad.some(p => p !== 'hints')) trouble = bad.every(p => good?.data?.[p] != null) ? 'restored' : 'lost';
  } catch (e) { locked = true; trouble = 'full'; console.warn('save.js: a damaged save could not be put aside, so nothing is written over it', e); }
}
function keepGood() { if (!ls || testing || locked) return; const now = parts(); try { if (now.schema === String(SCHEMA) && JSON.parse(now.data.pet || 'null')?.born && Object.keys(now.data).every(p => reads(p, now.data[p]))) ls.setItem(GOOD_KEY, JSON.stringify(now)); } catch (e) {} }
function migrate() {
  if (!ls || testing || locked) return; const data = {};
  try {
    const from = +ls.getItem(SCHEMA_KEY) || 0; if (from >= SCHEMA) return;
    for (const k of Object.values(KEYS)) { const v = ls.getItem(k); if (v != null) data[k] = v; }
    if (Object.keys(data).length) ls.setItem(BACKUP_KEY, JSON.stringify({ schema: from, at: new Date().toISOString(), data }));
    for (let n = from + 1; n <= SCHEMA; n++) MIGRATE[n]?.();
    ls.setItem(SCHEMA_KEY, String(SCHEMA));
  } catch (e) { try { for (const k in data) ls.setItem(k, data[k]); } catch (e2) {} console.error('save.js: migration failed, old save left as it was', e); } // a step that was already done is undone too
}
mend(); migrate(); keepGood();

// Colson's own save, as seen from dev mode. Without ?dev=1 none of this does anything.
//   Real.pet()       his creature, only to look at       Real.copy()   play on a copy of it in dev mode
//   Real.reset()     start it over: pet, hints and things go into 'xeno:kept' first (the last 5 resets stay there)
//   Real.kept()      the creature that Real.restore() would put back; one hatched since then is kept in its place
const KEPT_KEY = 'xeno:kept';
const kept = () => { try { return JSON.parse(ls.getItem(KEPT_KEY)) || []; } catch (e) { return []; } };
const pack = () => { const data = {}; for (const p of PARTS) { const v = ls.getItem(REAL[p]); if (v != null) data[p] = v; } return { at: new Date().toISOString(), schema: ls.getItem('xeno:schema'), data }; };
const petOf = (s) => { try { const p = JSON.parse(s || 'null'); return p?.born ? p : null; } catch (e) { return null; } };
const unpack = (o) => { ls.removeItem('xeno:good'); /* the copy of another creature */ for (const p of PARTS) if (o.data[p] == null) ls.removeItem(REAL[p]); else ls.setItem(REAL[p], o.data[p]); if (o.schema == null) ls.removeItem('xeno:schema'); else ls.setItem('xeno:schema', o.schema); };
// A backup outside the browser (backup.js): the same parts as one text, for a file.
//   Save.backup()      that text, or null without a creature       Save.here()   the creature on this device: { pet, crystals } | null
//   Save.readBackup(text)   { pet, crystals, o } or { wrong: 'file' | 'newer' }       Save.putBack(s)   what readBackup gave takes the place of the save here,
//   which goes into 'xeno:kept' first. The page has to load again after it, and saves nothing until then
//   Save.persist()     ask the browser not to clear the saves by itself. It may say no
const seen = (o) => { const pet = petOf(o.data.pet); let spent = 0; try { spent = JSON.parse(o.data.own || 'null')?.spent || 0; } catch (e) {} return pet && { pet: { ...pet, together: pet.together || 0 }, crystals: Math.max(0, (pet.crystals || 0) - spent) }; };
Object.assign(Save, {
  here: () => (ls && !DEV && !testing ? seen(pack()) : null),
  backup: () => (Save.here() ? JSON.stringify({ app: 'xeno', ...pack() }) : null),
  readBackup(text) {
    try {
      const o = JSON.parse(text), d = o?.data; if (o?.app !== 'xeno' || !d || !(+o.schema >= 1)) return { wrong: 'file' }; if (+o.schema > SCHEMA) return { wrong: 'newer' };
      const data = {}; for (const p of PARTS) if (d[p] != null) { if (typeof d[p] !== 'string' || !reads(p, d[p])) return { wrong: 'file' }; data[p] = d[p]; }
      const s = seen({ data }); return s ? { ...s, o: { schema: String(+o.schema), data } } : { wrong: 'file' };
    } catch (e) { return { wrong: 'file' }; }
  },
  putBack(s) {
    if (!ls || DEV || testing || !s?.o) return false; const was = pack();
    try { if (Object.keys(was.data).length) ls.setItem(KEPT_KEY, JSON.stringify([was, ...kept()].slice(0, 5))); } catch (e) { return false; } // no copy, no swap
    try { stale = true; unpack(s.o); return true; } catch (e) { try { unpack(was); } catch (e2) {} stale = false; return false; }
  },
  persist() { if (!testing && !DEV) try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {} },
});
const on = DEV && !!ls;
export const Real = {
  pet: () => (on ? petOf(ls.getItem(REAL.pet)) : null), kept: () => (on ? petOf(kept()[0]?.data.pet) : null),
  copy() { if (!Real.pet()) return false; for (const p of PARTS) { const v = ls.getItem(REAL[p]); if (v == null) ls.removeItem(KEYS[p]); else ls.setItem(KEYS[p], v); } const n = ls.getItem('xeno:schema'); if (n == null) ls.removeItem(SCHEMA_KEY); else ls.setItem(SCHEMA_KEY, n); migrate(); for (const p of PARTS) known[KEYS[p]] = ls.getItem(KEYS[p]); return true; },
  reset() { if (!Real.pet()) return false; try { ls.setItem(KEPT_KEY, JSON.stringify([pack(), ...kept()].slice(0, 5))); } catch (e) { return false; } unpack({ data: {}, schema: ls.getItem('xeno:schema') }); return true; }, // no copy, no reset
  restore() {
    const [o, ...rest] = kept(); if (!on || !petOf(o?.data.pet)) return false; const now = Real.pet() ? [pack()] : [];
    try { ls.setItem(KEPT_KEY, JSON.stringify([...now, o, ...rest])); unpack(o); ls.setItem(KEPT_KEY, JSON.stringify([...now, ...rest])); return true; } catch (e) { return false; } // at every moment both are stored somewhere
  },
};

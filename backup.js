// Xeno: the page for keeping a backup outside the browser, opened from the start screen. A browser can clear what a site has saved
// (Safari may after seven days of browsing without a tap on it); a file in the device's own Files is safe from that.
//   const backup = createBackup();   backup.open()   backup.close()   backup.on
// Putting a file back over a living creature can't happen by accident: it shows both, and the button has to be held for HOLD seconds.
// The creature that was here is kept first (xeno:kept in save.js), and dev mode can bring it back.
import { Save } from './save.js';
import { STAGES } from './mind.js';
import { dayNumber } from './care.js';

const HOLD = 3, style = document.createElement('style');
style.textContent = `#backup h2 { margin: 0 0 8px; font-size: 38px; line-height: 1; font-weight: normal; color: var(--teal); } #backup p { margin: 0 0 6px; font: 600 17px/1.4 system-ui, sans-serif; color: var(--lilac); overflow-wrap: anywhere; } #backup .say { color: var(--gold); } #backup .say:empty { display: none; }
#backup .both { display: flex; gap: 10px; margin: 12px 0; } #backup .both > div { flex: 1; padding: 12px 14px; border-radius: 18px; background: rgba(207,200,255,.13); font: 600 15px/1.4 system-ui, sans-serif; color: var(--lilac); } #backup .both b { display: block; font: 24px "Lilita One", system-ui, sans-serif; color: var(--gold); }
#backup button { touch-action: none; } #backup .hold { background: linear-gradient(90deg, var(--gold) 50%, var(--lilac) 0) 100% 0 / 200% 100%; } #backup .hold.down { background-position: 0 0; transition: background-position ${HOLD}s linear; }`; document.head.append(style);

const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const button = (text, icon, go, cls) => { const b = make('button', text, cls); b.type = 'button'; b.dataset.icon = icon; if (go) b.onclick = go; return b; };
const about = (title, s) => { const e = make('div', title); e.append(make('b', STAGES[s.pet.stage - 1].name), make('span', `Day ${dayNumber(s.pet)}, ${s.crystals} ${s.crystals === 1 ? 'Crystal' : 'Crystals'}`)); return e; };
const WRONG = { file: 'That file is not a Xeno backup. Nothing was changed.', newer: 'That backup is from a newer version of the game. Reload the page and try again.' };

export function createBackup() {
  const el = make('div'), sheet = make('div', '', 'sheet'), file = make('input'); el.id = 'backup'; el.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Back Up Xeno'); el.append(sheet); document.body.append(el);
  file.type = 'file'; file.accept = '.json,application/json'; let timer = 0, stop = () => {};
  file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; let s; try { s = f.size < 4e6 ? Save.readBackup(await f.text()) : { wrong: 'file' }; } catch (e) { s = { wrong: 'file' }; } if (!el.hidden) s.wrong ? home(WRONG[s.wrong]) : ask(s); };
  function page(...parts) { clearTimeout(timer); sheet.replaceChildren(make('h2', 'Back Up Xeno'), ...parts); sheet.querySelector('button')?.focus({ preventScroll: true }); }
  function home(say = '') {
    const now = Save.here(), keep = button('Save A Backup', 'away', store, 'main'); if (!now) keep.hidden = true;
    page(make('p', 'A browser can clear what a game has saved. A backup is a small file that keeps Xeno safe outside the browser.'), make('p', say, 'say'), keep, button('Put A Backup Back', 'back', () => file.click()), button('Done', 'done', close));
  }
  function store() {
    const s = Save.backup(); if (!s) return; const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'), a = make('a'); a.download = `xeno-backup-${day}.json`;
    a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); home(`Look for ${a.download} in your downloads. Save a new one now and then.`);
  }
  function ask(s) {
    const now = Save.here(), both = make('div', '', 'both'), swap = () => { if (Save.putBack(s)) location.reload(); else home('That did not work. Nothing was changed.'); }; both.append(about('In The Backup', s)); if (now) both.append(about('Here Now', now));
    const go = now ? button('Hold To Swap', 'back', null, 'hold') : button('Put It Back', 'back', swap, 'main');
    if (now) { const down = () => { if (go.classList.contains('down')) return; go.classList.add('down'); timer = setTimeout(swap, HOLD * 1000); }, up = () => { go.classList.remove('down'); clearTimeout(timer); }; stop = up; go.onpointerdown = down; go.onkeydown = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); down(); } }; for (const n of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) go.addEventListener(n, up); go.oncontextmenu = (e) => e.preventDefault(); }
    page(make('p', now ? 'The Xeno in the backup will take the place of the one here.' : 'This Xeno will come back.'), both, button('Go Back', 'prev', () => home()), go);
  }
  function close() { clearTimeout(timer); el.hidden = true; }
  addEventListener('keydown', (e) => { if (e.code === 'Escape' && !el.hidden) { e.preventDefault(); close(); } }, true); addEventListener('visibilitychange', () => stop());
  return { open() { el.hidden = false; home(); }, close, get on() { return !el.hidden; } };
}

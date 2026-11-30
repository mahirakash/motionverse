{
const ICON = {
  all: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  space: '<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)"/>',
  particles: '<circle cx="5" cy="6" r="1.4"/><circle cx="12" cy="4" r="1.4"/><circle cx="18" cy="9" r="1.4"/><circle cx="7" cy="14" r="1.4"/><circle cx="14" cy="13" r="1.4"/><circle cx="10" cy="20" r="1.4"/><circle cx="19" cy="18" r="1.4"/>',
  gradients: '<circle cx="9" cy="10" r="6"/><circle cx="15" cy="14" r="6"/>',
  lines: '<path d="M2 8c3-4 6 4 10 0s7 4 10 0M2 14c3-4 6 4 10 0s7 4 10 0"/>',
  grids: '<path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/>',
  data: '<path d="M5 20V10M10 20V4M15 20v-8M20 20v-5"/>',
  nature: '<path d="M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5z"/>',
  move: '<path d="M3 15l4-1 9-7c1.5-1.2 3.6-.8 4.2.4.4.9-.1 2-1 2.6L9 17l-1 4-2-.5 .3-3.5L3 15z"/>',
  interactive: '<path d="M6 3l12 8-5 1.5L16 20l-2.5 1-3-7.5L6 17z"/>',
  zero: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  a11y: '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8l7 1.5L19 8M12 9.5V15l-3 6M12 15l3 6"/>',
  retina: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>'
};
const CATS = [['all', 'All'], ['space', 'Space'], ['particles', 'Particles'], ['move', 'On the move'], ['nature', 'Nature'], ['gradients', 'Gradients'], ['lines', 'Lines'], ['grids', 'Grids'], ['data', 'Data & UI'], ['interactive', 'Interactive']];
const FX = KK_META.map(f => Object.assign({}, f, { run: window[f.fn], kb: ((kkStage.toString().length + window[f.fn].toString().length) / 1024).toFixed(1) }));
const CORE = kkStage.toString();
const SW = { dark: ['#ffffff', '#ff385c', '#9fd8c3', '#b9b0ff', '#ffd59e'], light: ['#1d1a1f', '#ff385c', '#2f7d68', '#5b4fc4', '#a86a1c'] };
const TABS = [['html', 'HTML'], ['react', 'React'], ['next', 'Next.js'], ['vue', 'Vue'], ['svelte', 'Svelte'], ['wc', 'Web component'], ['npm', 'npm'], ['mcp', 'AI / MCP']];
const $ = id => document.getElementById(id);
// Anonymous usage analytics: no names, emails or IPs. Only sent from the deployed site.
const kkVid = (() => { try { let v = localStorage.getItem('kk-vid'); if (!v) { v = Math.random().toString(36).slice(2, 12); localStorage.setItem('kk-vid', v); } return v; } catch (e) { return 'anon'; } })();
function track(type, data) {
  if (!/^https?:$/.test(location.protocol) || /claude\.ai|claudeusercontent|localhost-artifact/.test(location.host)) return;
  try { fetch('/api/track', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ type, vid: kkVid, ref: document.referrer ? new URL(document.referrer).host : '' }, data || {})) }).catch(() => {}); } catch (e) { }
}
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
let favs = []; try { favs = JSON.parse(store('kk-favs') || '[]'); } catch (e) { }
let mode = store('kk-theme-v2') || 'dark', cat = 'all', onlyFav = false, live = new Map();

function setMode(m) {
  mode = m; store('kk-theme-v2', m); document.documentElement.dataset.kk = m;
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  if ($('sheet').classList.contains('open')) open(cur.id, true); else { render(); mountHeroBg(); }
}
document.querySelectorAll('.seg').forEach(s => s.addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b && b.dataset.mode !== mode) setMode(b.dataset.mode); }));

$('cats').innerHTML = CATS.map(([k, l]) => `<button class="cat" data-c="${k}" aria-pressed="${k === 'all'}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${l}</button>`).join('');
$('cats').addEventListener('click', e => { const b = e.target.closest('.cat'); if (!b) return; cat = b.dataset.c; track('category', { cat }); document.querySelectorAll('.cat').forEach(c => c.setAttribute('aria-pressed', c === b)); render(); });
let qT = 0; $('q').addEventListener('input', () => { render(); clearTimeout(qT); const v = $('q').value.trim(); if (v.length > 1) qT = setTimeout(() => track('search', { q: v.slice(0, 40).toLowerCase() }), 1200); });
$('favBtn').addEventListener('click', () => { onlyFav = !onlyFav; $('favBtn').setAttribute('aria-pressed', onlyFav); $('favBtn').textContent = onlyFav ? '♥ Saved' : '♡ Saved'; render(); });

let lazy, heroBgKill = null;
function mountHeroBg() { if (heroBgKill) heroBgKill(); heroBgKill = dotField($('heroBg'), { color: mode === 'light' ? '#e6c3cb' : '#4a2a38', bg: 'transparent', density: 0.9, still: false }); }
function unmountAll() { live.forEach(d => d()); live.clear(); if (lazy) lazy.disconnect(); }
function render() {
  unmountAll();
  lazy = new IntersectionObserver(es => es.forEach(en => {
    const id = en.target.dataset.id;
    if (en.isIntersecting && !live.has(id)) { const f = FX.find(z => z.id === id); live.set(id, f.run(en.target, Object.assign({ dpr: Math.min(1.5, window.devicePixelRatio || 1), density: 0.9, text: 'HELLO', still: false }, f[mode]))); }
  }), { rootMargin: '200px' });
  const q = $('q').value.trim().toLowerCase();
  const list = FX.filter(f => (cat === 'all' || f.cat === cat || (cat === 'interactive' && f.i)) && (!onlyFav || favs.includes(f.id)) && (!q || (f.name + ' ' + f.tags + ' ' + f.cat).toLowerCase().includes(q)));
  $('count').textContent = list.length === FX.length ? '' : list.length + ' of ' + FX.length + ' effects';
  $('grid').innerHTML = list.length ? list.map(f => `
    <article class="card" tabindex="0" data-open="${f.id}" aria-label="${esc(f.name)}">
      <div class="thumb" data-id="${f.id}" style="background:${f[mode].bg}">
        <button class="heart" data-fav="${f.id}" aria-pressed="${favs.includes(f.id)}" aria-label="Save ${esc(f.name)}"><svg viewBox="0 0 32 32"><path d="M16 28c7-4.7 14-10 14-17 0-3.9-3.1-7-7-7-2.8 0-5.2 1.6-7 4-1.8-2.4-4.2-4-7-4-3.9 0-7 3.1-7 7 0 7 7 12.3 14 17z"/></svg></button>
      </div>
      <div class="meta"><b>${esc(f.name)}</b><span class="rt">${CATS.find(c => c[0] === f.cat)[1]}</span></div>
      <div class="sub">${esc(f.desc.split('. ')[0].replace(/\.$/, ''))}.</div>
    </article>`).join('') : `<div class="empty">No effects match. Try “space”, “rain” or “grid”.</div>`;
  document.querySelectorAll('.thumb').forEach(t => lazy.observe(t));
}
$('grid').addEventListener('click', e => {
  const h = e.target.closest('[data-fav]');
  if (h) { e.stopPropagation(); toggleFav(h.dataset.fav); h.setAttribute('aria-pressed', favs.includes(h.dataset.fav)); return; }
  const c = e.target.closest('[data-open]'); if (c) location.hash = c.dataset.open;
});
$('grid').addEventListener('keydown', e => { const c = e.target.closest('[data-open]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = c.dataset.open; } });
function toggleFav(id) { track('save', { effect: id }); favs = favs.includes(id) ? favs.filter(f => f !== id) : favs.concat(id); store('kk-favs', JSON.stringify(favs)); toast(favs.includes(id) ? 'Saved' : 'Removed from saved'); }

let cur = null, opts = {}, heroKill = null, tab = 'html';
const AMEN = [['zero', 'Zero dependencies'], ['pause', 'Pauses when off-screen'], ['a11y', 'Respects reduced motion'], ['retina', 'Retina-sharp canvas'], ['code', 'Any framework, MIT licence']];
function mcpText() {
  return `# 1. Connect once (Claude Code)\nclaude mcp add --transport http motionverse ${KK_SITE}/mcp\n\n# Cursor / Windsurf / other clients: add to your MCP config\n{\n  "mcpServers": {\n    "motionverse": { "url": "${KK_SITE}/mcp" }\n  }\n}\n\n# Local alternative (no network), after npm publish\nnpx -y ${KK_PKG} mcp\n\n# 2. Then just ask\n"Add the ${cur.name.toLowerCase()} background from motionverse to my hero section,\n colour ${opts.color}, ${mode} theme."\n\n# Tools the server exposes\nlist_effects   search and filter all ${FX.length} effects\nget_effect     code for html | react | next | vue | svelte | wc | npm`;
}
function snippet() { return tab === 'mcp' ? mcpText() : kkSnippet(cur, CORE, cur.run.toString(), opts, tab, KK_PKG); }
function drawCode() { $('code').textContent = snippet(); $('fine').textContent = tab === 'npm' ? 'npm and CDN work once the package is published' : tab === 'mcp' ? 'The endpoint works once the site is deployed' : 'Zero dependencies — nothing to install'; }
function mountHero() { if (heroKill) heroKill(); heroKill = cur.run($('hero'), Object.assign({ still: false }, opts)); }
function open(id, keep) {
  const f = FX.find(z => z.id === id); if (!f) return close(true);
  const prev = keep ? { speed: opts.speed, density: opts.density, text: opts.text } : {};
  cur = f; opts = Object.assign({ color: f[mode].color, bg: f[mode].bg, speed: 1, density: 1 }, f.text ? { text: 'HELLO' } : {});
  if (keep) { opts.speed = prev.speed; opts.density = prev.density; if (f.text) opts.text = prev.text; }
  unmountAll(); if (heroBgKill) { heroBgKill(); heroBgKill = null; }
  $('sTitle').textContent = f.name; $('bTitle').textContent = `Free · ${f.kb} KB · MIT licence`;
  $('sSub').innerHTML = `${CATS.find(c => c[0] === f.cat)[1]}${f.i ? ' · Interactive' : ''} · <span style="text-decoration:underline">${esc(f.fn)}()</span>`;
  $('sDesc').textContent = f.desc;
  $('sHint').textContent = /ripple|bubbles|runner|train/.test(f.id) ? 'Tap or click to interact' : f.i ? 'Move your cursor over it' : 'Live preview';
  $('amen').innerHTML = AMEN.concat(f.i ? [['interactive', 'Reacts to cursor and touch']] : []).map(([k, l]) => `<div><svg viewBox="0 0 24 24">${ICON[k]}</svg>${l}</div>`).join('');
  $('hero').style.background = opts.bg; $('hero').style.boxShadow = mode === 'light' ? 'inset 0 0 0 1px var(--line)' : '';
  const sw = [f[mode].color, SW[mode][1], SW[mode][0], f.tint[mode]].concat(SW[mode].slice(2).filter(c => c !== f.tint[mode])).filter((c, i, a) => a.indexOf(c) === i).slice(0, 6);
  $('sw').innerHTML = sw.map(c => `<button data-c="${c}" style="background:${c}" aria-label="Colour ${c}" aria-pressed="${c === opts.color}"></button>`).join('') + `<input type="color" id="cc" value="${opts.color}" aria-label="Custom colour">`;
  $('spd').value = opts.speed; $('den').value = opts.density; $('spdO').textContent = (+opts.speed).toFixed(1) + '×'; $('denO').textContent = (+opts.density).toFixed(1) + '×';
  $('txtF').hidden = !f.text; $('txt').value = opts.text || '';
  $('sFav').setAttribute('aria-pressed', favs.includes(id)); $('sFav').textContent = favs.includes(id) ? '♥ Saved' : '♡ Save';
  $('sheet').classList.add('open'); if (!keep) $('sheet').scrollTop = 0; document.body.style.overflow = 'hidden';
  mountHero(); setTab(tab); if (!keep) track('open', { effect: id });
}
function close(fromHash) {
  if (heroKill) { heroKill(); heroKill = null; }
  $('sheet').classList.remove('open'); document.body.style.overflow = '';
  if (!fromHash && location.hash) history.replaceState(null, '', location.pathname + location.search);
  render(); mountHeroBg();
}
function setTab(t) {
  tab = t;
  $('tabs').innerHTML = TABS.map(([k, l]) => `<button class="tab" role="tab" data-t="${k}" aria-selected="${k === tab}">${l}</button>`).join('');
  drawCode();
}
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { setTab(b.dataset.t); track('tab', { effect: cur.id, fw: b.dataset.t }); } });
let deb = 0; const remount = () => { clearTimeout(deb); deb = setTimeout(mountHero, 120); drawCode(); };
$('sw').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; opts.color = b.dataset.c; document.querySelectorAll('#sw [data-c]').forEach(z => z.setAttribute('aria-pressed', z === b)); $('cc').value = b.dataset.c; remount(); });
$('sw').addEventListener('input', e => { if (e.target.id === 'cc') { opts.color = e.target.value; document.querySelectorAll('#sw [data-c]').forEach(z => z.setAttribute('aria-pressed', false)); remount(); } });
$('spd').addEventListener('input', e => { opts.speed = +e.target.value; $('spdO').textContent = (+e.target.value).toFixed(1) + '×'; remount(); });
$('den').addEventListener('input', e => { opts.density = +e.target.value; $('denO').textContent = (+e.target.value).toFixed(1) + '×'; remount(); });
$('txt').addEventListener('input', e => { opts.text = e.target.value || ' '; remount(); });
$('close').addEventListener('click', () => close(false));
$('resetBtn').addEventListener('click', () => { const keepTab = tab; open(cur.id, false); setTab(keepTab); toast('Reset to defaults'); });
$('sFav').addEventListener('click', () => { toggleFav(cur.id); $('sFav').setAttribute('aria-pressed', favs.includes(cur.id)); $('sFav').textContent = favs.includes(cur.id) ? '♥ Saved' : '♡ Save'; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('sheet').classList.contains('open')) close(false); });
async function copyText(txt, label) {
  try { await navigator.clipboard.writeText(txt); toast(label || 'Copied'); }
  catch (err) { toast('Copy failed — select the text and press Ctrl/⌘ + C'); }
}
const MCP_URL = KK_SITE + '/mcp';
const MCP_SETUP = {
  claude: ['Run in your terminal', 'claude mcp add --transport http motionverse ' + MCP_URL],
  cursor: ['Add to ~/.cursor/mcp.json (or Cursor Settings → MCP → Add new server)', JSON.stringify({ mcpServers: { motionverse: { url: MCP_URL } } }, null, 2)],
  codex: ['Run in your terminal', 'codex mcp add motionverse --url ' + MCP_URL],
  windsurf: ['Add to ~/.codeium/windsurf/mcp_config.json, then press refresh in Cascade', JSON.stringify({ mcpServers: { motionverse: { serverUrl: MCP_URL } } }, null, 2)],
  vscode: ['Run in your terminal (or add it to .vscode/mcp.json)', "code --add-mcp '" + JSON.stringify({ name: 'motionverse', type: 'http', url: MCP_URL }) + "'"],
  gemini: ['Run in your terminal', 'gemini mcp add --transport http motionverse ' + MCP_URL]
};
let mcpTool = 'claude';
document.querySelectorAll('.tool').forEach(b => b.addEventListener('click', () => {
  mcpTool = b.dataset.tool; document.querySelectorAll('.tool').forEach(z => z.setAttribute('aria-pressed', z === b));
  $('mcpWhere').textContent = MCP_SETUP[mcpTool][0]; $('mcpCmd').textContent = MCP_SETUP[mcpTool][1]; track('mcp_tool', { tool: mcpTool });
}));
$('mcpCopy').addEventListener('click', () => (track('mcp_copy', { tool: mcpTool }), copyText($('mcpCmd').textContent, 'MCP command copied — paste it in your terminal')));
$('copy').addEventListener('click', async () => {
  const txt = snippet(); track('copy', { effect: cur.id, fw: tab });
  try { await navigator.clipboard.writeText(txt); toast('Copied ' + txt.length.toLocaleString() + ' characters'); }
  catch (err) {
    const r = document.createRange(); r.selectNodeContents($('code')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { }
    toast(ok ? 'Copied' : 'Code selected — press Ctrl/⌘ + C');
  }
});
let tt = 0; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); }
function route() { const h = location.hash.slice(1); if (h && FX.some(f => f.id === h)) open(h); else if ($('sheet').classList.contains('open')) close(true); }
window.addEventListener('hashchange', route);
document.querySelectorAll('[data-jump]').forEach(a => a.addEventListener('click', () => { const b = document.querySelector('.cat[data-c="' + a.dataset.jump + '"]'); if (b) b.click(); }));
document.documentElement.dataset.kk = mode;
document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
render(); mountHeroBg(); route(); track('view', { path: location.hash.slice(1) || 'home' });
window.__KK = { FX, snip: (id, fw, m) => { const f = FX.find(z => z.id === id); const o = Object.assign({ speed: 1, density: 1 }, f[m || 'dark'], f.text ? { text: 'HELLO' } : {}); return kkSnippet(f, CORE, f.run.toString(), o, fw, KK_PKG); }, setMode };
}

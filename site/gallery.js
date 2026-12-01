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
function mountHeroBg() { if (heroBgKill) heroBgKill(); heroBgKill = dotField($('heroBg'), { color: mode === 'light' ? '#e6c3cb' : '#6b3a4e', bg: 'transparent', density: 1.1, still: false }); }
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
$('copy').addEventListener('click', async () => {
  const txt = snippet(); track('copy', { effect: cur.id, fw: tab });
  try { await navigator.clipboard.writeText(txt); toast('Copied ' + txt.length.toLocaleString() + ' characters'); setTimeout(showHello, 2500); }
  catch (err) {
    const r = document.createRange(); r.selectNodeContents($('code')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { }
    toast(ok ? 'Copied' : 'Code selected — press Ctrl/⌘ + C');
  }
});
let tt = 0; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); }

/* ---------- pages: MCP, About, Blog ---------- */
const ME = {
  name: 'Mahir Abrar Akash', site: 'https://www.mahir.design', photo: '__MAHIR_PHOTO__',
  support: '', // set to your Ko-fi / Polar / Patreon link to show a support button on the About page
  links: [
    ['LinkedIn', 'in/mahirakash', 'https://www.linkedin.com/in/mahirakash', 'in'],
    ['Dribbble', '@mahirakash', 'https://dribbble.com/mahirakash', 'dr'],
    ['Behance', '@mahirakash', 'https://www.behance.net/mahirakash', 'be'],
    ['Website', 'mahir.design', 'https://www.mahir.design', 'web']
  ]
};
const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/></svg>';
const MONO = { in: 'in', dr: 'Dr', be: 'Bē' };
$('followList').innerHTML = ME.links.map(([n, h, u, k]) => `<a class="flink" href="${u}" target="_blank" rel="noopener"><span class="ic">${k === 'web' ? GLOBE : MONO[k]}</span><span><b>${n}</b><small>${h}</small></span><span class="go" aria-hidden="true">↗</span></a>`).join('');

const fxById = id => FX.find(f => f.id === id) || FX[0];
const EDITORS = [['claude', 'Claude Code', 'CC'], ['cursor', 'Cursor', 'Cu'], ['codex', 'Codex', 'Cx'], ['windsurf', 'Windsurf', 'Ws'], ['vscode', 'VS Code', 'VS'], ['gemini', 'Gemini CLI', 'Ge']];
const PROMPTS = ['Add a slow aurora behind my hero section', 'Find a space background for a pricing page', 'Give me the Vue version of the starfield warp', 'Make the fireflies effect match #2563eb', 'Add a subtle grid that reacts to the cursor', 'Put falling cherry blossoms on the 404 page'];
function editorIcon(k, mono) { return `<span class="mono">${mono}</span><img src="icons/${k}.svg" alt="" width="32" height="32" hidden onload="this.hidden=false;this.previousElementSibling.remove()">`; }

const DEMOS = [
  { fx: 'aurora', color: '#7dd3c0', bg: '#0b1512', ink: '#eafaf5', accent: '#7dd3c0', brand: 'Quill', links: ['Product', 'Templates', 'Pricing'], cta: 'Start writing',
    prompt: 'Add a calm aurora behind the hero of my note-taking app. Keep it subtle.', h: 'Notes that write themselves.', p: 'Quill turns meetings, voice memos and links into clean notes you can actually find later.', fw: 'next' },
  { fx: 'wind-farm', side: 1, color: '#e6edf3', bg: '#0b1118', ink: '#f2f6fa', accent: '#9fd3ff', brand: 'Northwind', links: ['Projects', 'Impact', 'Careers'], cta: 'Get a quote',
    prompt: 'My energy startup homepage needs a wind turbine background, dark and calm.', h: 'Clean power, around the clock.', p: 'Offshore wind for cities and factories, from planning to the first kilowatt.', fw: 'react' },
  { fx: 'spiral-galaxy', side: 1, color: '#b69cff', bg: '#0e0b18', ink: '#f3efff', accent: '#b69cff', brand: 'Orbit', links: ['Features', 'Changelog', 'Docs'], cta: 'Join the waitlist',
    prompt: 'Put a slowly spinning galaxy behind our launch page, in purple.', h: 'Launch day is closer than it looks.', p: 'Orbit plans your release, writes the notes and tells your users when it ships.', fw: 'html' }
];
$('mcp').innerHTML = `<div class="mx-head">
  <h2 id="mcpTitle">Ask for motion. Get it in your code.</h2>
  <p>Connect the Motionverse MCP to Claude Code, Cursor, Codex or any editor that supports MCP, then ask for a background in plain words.</p>
  <div class="mx-pill" role="tablist" aria-label="Editor">${EDITORS.map(([k, n, m], i) => `<button class="editor" role="tab" data-ed="${k}" aria-pressed="${i === 0}" aria-label="${n}">${editorIcon(k, m)}<span class="nm">${n}</span></button>`).join('')}</div>
  <div class="mx-code"><div class="mx-where" id="edWhere"></div><div class="cmdrow"><pre id="edCmd"></pre><button class="btn" id="edCopy">Copy</button></div></div>
</div>
<div class="mx-demo">
  <div class="mx-ask"><div class="bubble" id="dPrompt"></div><span class="avatar" aria-hidden="true">You</span></div>
  <details class="mx-used"><summary><span class="mxlogo"><svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="6" fill="currentColor"/><ellipse cx="16" cy="16" rx="14" ry="5" stroke="currentColor" stroke-width="2.2" transform="rotate(-20 16 16)"/></svg></span>Used 2 Motionverse tools</summary><pre id="dCalls"></pre></details>
  <div class="mx-stage">
    <button class="mx-nav prev" id="dPrev" aria-label="Previous example">‹</button>
    <div class="browser"><div class="bbar"><i></i><i></i><i></i><span id="dUrl"></span></div>
      <div class="site" id="dSite"><div class="site-bg" id="dBg"></div>
        <div class="site-nav"><b id="dBrand"></b><span id="dLinks"></span><em id="dCta"></em></div>
        <div class="site-hero"><h3 id="dH"></h3><p id="dP"></p><div class="site-btns"><em id="dCta2"></em><u>See how it works</u></div></div>
      </div>
    </div>
    <button class="mx-nav next" id="dNext" aria-label="Next example">›</button>
  </div>
  <div class="mx-dots" id="dDots">${DEMOS.map((_, i) => `<button aria-label="Example ${i + 1}" data-i="${i}"></button>`).join('')}</div>
</div>
<div class="mcp-foot"><div class="endpoint"><code id="mcpUrl">${esc(MCP_URL)}</code><button class="btn" id="mcpUrlCopy">Copy URL</button></div><span style="color:var(--muted);font-size:14px">No key, no account. Tools: list_effects, get_effect</span></div>`;

let edKey = 'claude';
function showEd() { $('edWhere').textContent = MCP_SETUP[edKey][0]; $('edCmd').textContent = MCP_SETUP[edKey][1]; }
document.querySelectorAll('.mx-pill .editor').forEach(b => b.addEventListener('click', () => { edKey = b.dataset.ed; document.querySelectorAll('.mx-pill .editor').forEach(z => z.setAttribute('aria-pressed', z === b)); showEd(); track('mcp_tool', { tool: edKey }); }));
showEd();
$('edCopy').addEventListener('click', () => (track('mcp_copy', { tool: edKey }), copyText($('edCmd').textContent, 'Setup copied')));
$('mcpUrlCopy').addEventListener('click', () => copyText(MCP_URL, 'URL copied'));

let demoI = 0, demoKill = null, demoOn = false;
function showDemo(i) {
  demoI = (i + DEMOS.length) % DEMOS.length; const d = DEMOS[demoI], f = fxById(d.fx);
  $('dPrompt').textContent = d.prompt;
  $('dCalls').textContent = `motionverse · list_effects(query: "${f.name.toLowerCase()}")\n  └ best match: ${f.id}\nmotionverse · get_effect(id: "${f.id}", framework: "${d.fw}", color: "${d.color}")\n  └ code with your colour, ready to paste`;
  $('dUrl').textContent = d.brand.toLowerCase() + '.com';
  $('dBrand').textContent = d.brand; $('dLinks').innerHTML = d.links.map(l => `<span>${l}</span>`).join(''); $('dCta').textContent = d.cta; $('dCta2').textContent = d.cta;
  $('dH').textContent = d.h; $('dP').textContent = d.p;
  const s = $('dSite'); s.classList.toggle('side', !!d.side); s.style.setProperty('--sbg', d.bg); s.style.setProperty('--sink', d.ink); s.style.setProperty('--sacc', d.accent);
  document.querySelectorAll('#dDots button').forEach((b, k) => b.setAttribute('aria-current', k === demoI));
  if (demoKill) { try { (demoKill.destroy || demoKill)(); } catch (e) { } demoKill = null; } $('dBg').innerHTML = '';
  if (demoOn) { s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); try { demoKill = f.run($('dBg'), { color: d.color, bg: d.bg, speed: 0.9, density: 1 }); } catch (e) { } }
}
$('dPrev').addEventListener('click', () => showDemo(demoI - 1));
$('dNext').addEventListener('click', () => showDemo(demoI + 1));
$('dDots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showDemo(+b.dataset.i); });
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { demoOn = true; showDemo(demoI); io.disconnect(); } }, { rootMargin: '200px' }); io.observe($('mcp')); } else { demoOn = true; }
showDemo(0);

const POSTS = [
  { slug: 'webflow-background', fx: 'aurora', title: 'Add an animated background to a Webflow or Framer site', date: 'Dec 1, 2026', read: '3 min', body: `
<p>You don't need a plugin or a paid component for a moving background. Every Motionverse effect is a single script that draws on a canvas, so it works anywhere you can paste custom code.</p>
<h3>Webflow</h3>
<ol><li>Open an effect, for example <a href="#aurora">Aurora</a>, pick your colour, and copy the <b>HTML</b> tab.</li>
<li>In Webflow, add an <b>Embed</b> element inside the section you want to animate and paste the code.</li>
<li>Give the section <code>position: relative</code> and put your content above it with a higher z-index.</li>
<li>Publish. The designer canvas doesn't run scripts, so check it on the published site.</li></ol>
<h3>Framer</h3>
<p>Add an <b>Embed</b> layer, choose HTML, paste the same code and stretch the layer to fill the frame. Put it at the bottom of the layer list.</p>
<h3>Keep it light</h3>
<p>Each effect pauses when it scrolls out of view and stops moving for visitors who have reduced motion turned on, so you don't have to add that yourself. One background per page is usually enough.</p>` },
  { slug: 'nextjs-performance', fx: 'dot-field', title: 'Animated backgrounds in Next.js without slowing the page', date: 'Nov 28, 2026', read: '4 min', body: `
<p>Canvas effects run in the browser, so in the App Router they belong in a client component. The <b>Next.js</b> tab on every effect already starts with <code>'use client'</code>.</p>
<h3>Load it after the content</h3>
<p>If the background sits in the first screen, import it with <code>next/dynamic</code> and <code>ssr: false</code>. The text paints first and the animation starts a moment later, which keeps your Largest Contentful Paint about the same.</p>
<pre>const Aurora = dynamic(() => import('./Aurora'), { ssr: false });</pre>
<h3>Size and frame rate</h3>
<p>An effect is a few kilobytes with no dependencies. It caps the pixel ratio at 2, pauses off-screen through an IntersectionObserver and cleans up on unmount, so navigating between pages doesn't leave loops running.</p>
<h3>Test on a slow phone</h3>
<p>Lower <code>density</code> to 0.6 if you see dropped frames on older Android phones. Most effects look nearly the same.</p>` },
  { slug: 'ai-editor-setup', fx: 'constellation', title: 'Use Motionverse from Claude Code, Cursor or Codex', date: 'Nov 24, 2026', read: '2 min', body: `
<p>The Motionverse MCP server lets your AI editor search the library and drop an effect into your project, already written for your framework.</p>
<h3>Connect once</h3>
<p>Open the <a href="#mcp">MCP page</a>, pick your editor and copy the one-line setup. Restart the editor if it asks.</p>
<h3>Then just ask</h3>
<ul><li>"Show me space backgrounds that would suit a pricing page."</li><li>"Add the ripple grid behind my signup form, in our green."</li><li>"Switch the hero background to the Svelte version."</li></ul>
<p>The editor calls <code>list_effects</code> to search and <code>get_effect</code> to get the code. Nothing is sent to the server except the effect name and the settings you asked for.</p>` }
];

$('v-blog').innerHTML = `<div class="page wrap"><h1>Blog</h1><p class="lede">Short guides on adding motion to real sites.</p>
<div class="posts psec">${POSTS.map(p => `<a class="post-card" href="#blog-${p.slug}"><span class="pc-art" data-fx="${p.fx}"></span><span class="pc-body"><small>${p.date} · ${p.read} read</small><b>${esc(p.title)}</b><span class="pc-go">Read guide <i aria-hidden="true">→</i></span></span></a>`).join('')}</div></div>`;

$('v-about').innerHTML = `<div class="page wrap">
  <section class="about-hero">
    <div class="about-me">
      <figure class="about-avatar"><img src="${ME.photo}" alt="${ME.name}"></figure>
      <p class="about-kicker">Product designer · Bangladesh</p>
      <h1>Hi, I'm Mahir.</h1>
      <p class="about-bio">Product designer from Bangladesh, working with teams in the US. I build Motionverse in the evenings: ${FX.length} free, open-source backgrounds for any stack, with an MCP server so your AI editor can add them for you.</p>
      <div class="about-cta">
        <a class="primary" href="https://www.linkedin.com/in/mahirakash" target="_blank" rel="noopener">Connect on LinkedIn</a>
        ${ME.support ? `<a href="${ME.support}" target="_blank" rel="noopener">Support the project</a>` : ''}
      </div>
    </div>
    <div class="about-scene" data-fx="wind-farm" data-color="#dfe3ea" data-bg="#0d1014" role="img" aria-label="Wind turbines turning over a calm sea"></div>
  </section>
  <section class="psec stats" aria-label="Library in numbers">
    <div class="stat card"><b>${FX.length}</b><span>effects</span></div>
    <div class="stat card"><b>7</b><span>ways to install</span></div>
    <div class="stat card"><b>6</b><span>AI editors supported</span></div>
    <div class="stat card"><b>0</b><span>dependencies</span></div>
  </section>
</div>`;

let pageKills = [];
function mountArt(root) {
  root.querySelectorAll('[data-fx]').forEach(el => { const f = fxById(el.dataset.fx); try { pageKills.push(f.run(el, Object.assign({ speed: 0.8, density: 1 }, f.dark, f.text ? { text: 'MOTION' } : {}, el.dataset.color ? { color: el.dataset.color, bg: el.dataset.bg } : {}))); } catch (e) { } });
}
function killArt() { pageKills.forEach(k => { try { k && (k.destroy || k)(); } catch (e) { } }); pageKills = []; document.querySelectorAll('.view [data-fx]').forEach(el => { el.querySelectorAll('canvas').forEach(c => c.remove()); }); }
function showView(v, postSlug) {
  killArt();
  document.body.dataset.view = v;
  ['home', 'mcp', 'about', 'blog'].forEach(k => { $('v-' + k).hidden = k !== v; });
  document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (v === 'blog') {
    const p = POSTS.find(z => z.slug === postSlug);
    if (p) $('v-blog').innerHTML = `<article class="page wrap"><a class="crumb" href="#blog">← All posts</a><div class="post-head"><h1>${esc(p.title)}</h1><p class="meta-line">${p.date} · ${p.read} read · by ${ME.name}</p></div><div class="post-art" data-fx="${p.fx}"></div><div class="prose">${p.body}</div><p class="prose" style="margin-top:28px"><a href="#${p.fx}">Open the ${esc(fxById(p.fx).name)} effect</a></p></article>`;
    else $('v-blog').innerHTML = `<div class="page wrap"><h1>Blog</h1><p class="lede">Short guides on adding motion to real sites.</p><div class="posts psec">${POSTS.map(p => `<a class="post-card" href="#blog-${p.slug}"><span class="pc-art" data-fx="${p.fx}"></span><span class="pc-body"><small>${p.date} · ${p.read} read</small><b>${esc(p.title)}</b><span class="pc-go">Read guide <i aria-hidden="true">→</i></span></span></a>`).join('')}</div></div>`;
    mountArt($('v-blog'));
  }
  if (v === 'about') mountArt($('v-about'));
  if (v === 'home') mountHeroBg(); else if (heroBgKill) { heroBgKill(); heroBgKill = null; }
}
let curView = 'home';
function route() {
  const h = location.hash.slice(1);
  if (h && FX.some(f => f.id === h)) { open(h); return; }
  if ($('sheet').classList.contains('open')) close(true);
  let v = 'home', slug = '';
  if (h === 'mcp' || h === 'about' || h === 'blog') v = h;
  else if (h.startsWith('blog-')) { v = 'blog'; slug = h.slice(5); }
  const changed = v !== curView || v === 'blog';
  curView = v; if (changed) { showView(v, slug); window.scrollTo(0, 0); track('view', { path: h || 'home' }); }
  if (v === 'home' && h) { const el = document.getElementById(h); if (el) { el.scrollIntoView({ behavior: 'smooth' }); if (h === 'browse' || h === 'faq') try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } } }
}

/* ---------- thank-you card ---------- */
function showHello() {
  try { if (localStorage.getItem('mv-hello')) return; localStorage.setItem('mv-hello', '1'); } catch (e) { }
  const h = $('hello'); if (!h.hidden) return;
  $('helloIn').href = 'https://www.linkedin.com/in/mahirakash'; $('helloAlt').href = 'https://dribbble.com/mahirakash';
  h.hidden = false; const f = fxById('spiral-galaxy');
  try { pageKills.push(f.run($('helloArt'), Object.assign({ speed: 1, density: 1.2 }, f.dark))); } catch (e) { }
}
$('helloX').addEventListener('click', () => { $('hello').hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('hello').hidden = true; });
setTimeout(showHello, 45000);

window.addEventListener('hashchange', route);
document.querySelectorAll('[data-jump]').forEach(a => a.addEventListener('click', () => { const b = document.querySelector('.cat[data-c="' + a.dataset.jump + '"]'); if (b) b.click(); }));
document.documentElement.dataset.kk = mode;
document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
(function footBg() { const el = $('footBg'), f = fxById('wave-lines'); if (!el) return; let on = false;
  const go = () => { if (on) return; on = true; try { f.run(el, { color: mode === 'light' ? '#d9a3b0' : '#ff385c', bg: 'transparent', speed: 0.5, density: 0.9 }); } catch (e) { } };
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { go(); io.disconnect(); } }, { rootMargin: '300px' }); io.observe(el); } else go(); })();
const hdr = $('hdr'); const onScroll = () => hdr.classList.toggle('solid', scrollY > 24); addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('q').addEventListener('input', () => $('searchBox').classList.toggle('has', !!$('q').value));
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { }
if (location.hash === '#browse' || location.hash === '#faq') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
window.scrollTo(0, 0);
render(); document.body.dataset.view = 'home'; mountHeroBg(); route(); track('view', { path: location.hash.slice(1) || 'home' });
window.__KK = { FX, snip: (id, fw, m) => { const f = FX.find(z => z.id === id); const o = Object.assign({ speed: 1, density: 1 }, f[m || 'dark'], f.text ? { text: 'HELLO' } : {}); return kkSnippet(f, CORE, f.run.toString(), o, fw, KK_PKG); }, setMode };
}

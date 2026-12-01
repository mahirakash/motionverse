// Anonymous usage analytics. Events are stored one per key, grouped by day.
// Storage: Netlify Blobs in production; a local folder when KK_STORE_DIR is set (tests/dev).
import fs from 'node:fs/promises';
import path from 'node:path';

const TYPES = new Set(['view', 'open', 'copy', 'tab', 'search', 'save', 'category', 'mcp_copy', 'mcp_tool', 'mcp_connect', 'mcp_call']);
const clip = (v, n = 60) => (typeof v === 'string' ? v.slice(0, n) : undefined);

async function store() {
  if (process.env.KK_STORE_DIR) {
    const dir = process.env.KK_STORE_DIR;
    return {
      async setJSON(key, val) { const f = path.join(dir, key); await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, JSON.stringify(val)); },
      async list({ prefix }) { const d = path.join(dir, prefix); try { return { blobs: (await fs.readdir(d)).map((n) => ({ key: prefix + n })) }; } catch { return { blobs: [] }; } },
      async get(key) { try { return JSON.parse(await fs.readFile(path.join(dir, key), 'utf8')); } catch { return null; } }
    };
  }
  const { getStore } = await import('@netlify/blobs');
  const s = getStore('motionverse-events');
  return { setJSON: (k, v) => s.setJSON(k, v), list: (o) => s.list(o), get: (k) => s.get(k, { type: 'json' }) };
}

export async function record(ev, meta = {}) {
  if (!ev || !TYPES.has(ev.type)) return false;
  const now = new Date(), day = now.toISOString().slice(0, 10);
  const clean = {
    t: now.getTime(), type: ev.type, vid: clip(ev.vid, 16), effect: clip(ev.effect, 40), fw: clip(ev.fw, 12), q: clip(ev.q, 40),
    cat: clip(ev.cat, 20), tool: clip(ev.tool, 20), client: clip(ev.client, 40), ref: clip(ev.ref, 60),
    country: clip(meta.country, 4), device: meta.device
  };
  const s = await store();
  await s.setJSON(`ev/${day}/${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, clean);
  return true;
}

const top = (m, n = 10) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
const inc = (m, k) => { if (k) m[k] = (m[k] || 0) + 1; };

export async function stats(days = 30) {
  days = Math.max(1, Math.min(90, days | 0));
  const s = await store(), out = { days, totals: {}, prev: {}, daily: [], visitors: 0, recent: [], effects: [], topOpened: [], topCopied: [], frameworks: [], mcpEffects: [], mcpClients: [], mcpCopied: [], searches: [], countries: [], referrers: [], devices: [] };
  const vids = new Set(), all = [], mcpPick = {}, opened = {}, copied = {}, fws = {}, mcpE = {}, mcpC = {}, qs = {}, cc = {}, refs = {}, dev = {};
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), row = { day, views: 0, opens: 0, copies: 0, mcp: 0, visitors: 0 }, dv = new Set();
    const { blobs } = await s.list({ prefix: `ev/${day}/` });
    const evs = await Promise.all(blobs.map((b) => s.get(b.key)));
    for (const e of evs) {
      if (!e) continue;
      all.push(e);
      out.totals[e.type] = (out.totals[e.type] || 0) + 1;
      if (e.vid) { vids.add(e.vid); dv.add(e.vid); }
      if (e.type === 'view') row.views++;
      if (e.type === 'open') { row.opens++; inc(opened, e.effect); }
      if (e.type === 'copy') { row.copies++; inc(copied, e.effect); inc(fws, e.fw); }
      if (e.type === 'mcp_call') { row.mcp++; inc(mcpE, e.effect); }
      if (e.type === 'mcp_connect') inc(mcpC, e.client || 'unknown');
      if (e.type === 'mcp_copy') inc(mcpPick, e.tool || 'claude');
      if (e.type === 'search') inc(qs, e.q);
      if (e.type === 'view') { inc(cc, e.country); inc(refs, e.ref || 'direct'); inc(dev, e.device); }
    }
    row.visitors = dv.size; out.daily.push(row);
  }
  all.sort((a, b) => b.t - a.t);
  out.recent = all.slice(0, 40).map((e) => ({ t: e.t, type: e.type, effect: e.effect, fw: e.fw, q: e.q, tool: e.tool, client: e.client, country: e.country, device: e.device }));
  const fx = {};
  for (const e of all) if (e.effect && (e.type === 'open' || e.type === 'copy' || e.type === 'mcp_call' || e.type === 'save')) { const r = fx[e.effect] || (fx[e.effect] = { effect: e.effect, opens: 0, copies: 0, mcp: 0, saves: 0 }); if (e.type === 'open') r.opens++; else if (e.type === 'copy') r.copies++; else if (e.type === 'mcp_call') r.mcp++; else r.saves++; }
  out.effects = Object.values(fx).sort((a, b) => (b.opens + b.copies * 2 + b.mcp * 2) - (a.opens + a.copies * 2 + a.mcp * 2)).slice(0, 25);
  const half = Math.floor(days / 2);
  for (const k of ['views', 'opens', 'copies', 'mcp', 'visitors']) out.prev[k] = [out.daily.slice(0, days - half).reduce((s, r) => s + r[k], 0), out.daily.slice(days - half).reduce((s, r) => s + r[k], 0)];
  Object.assign(out, { visitors: vids.size, topOpened: top(opened), topCopied: top(copied), frameworks: top(fws), mcpEffects: top(mcpE), mcpClients: top(mcpC), mcpCopied: top(mcpPick), searches: top(qs), countries: top(cc), referrers: top(refs), devices: top(dev) });
  return out;
}

export function metaFrom(req, context) {
  const ua = req.headers.get('user-agent') || '';
  return { country: context && context.geo && context.geo.country ? context.geo.country.code : undefined, device: /mobile|android|iphone|ipad/i.test(ua) ? 'mobile' : 'desktop' };
}

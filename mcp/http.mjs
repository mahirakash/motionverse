// Streamable HTTP transport (stateless). Works as a Netlify/Vercel/Cloudflare-style fetch handler.
import { handle } from './handler.mjs';
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, mcp-protocol-version, mcp-session-id', 'access-control-allow-methods': 'POST, OPTIONS' };
export async function mcpFetch(req, opts = {}) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return new Response('Motionverse MCP endpoint. POST JSON-RPC here.', { status: 405, headers: { ...CORS, allow: 'POST' } });
  let msg; try { msg = await req.json(); } catch { return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400, headers: CORS }); }
  const h = (m) => handle(m, opts.onEvent);
  const out = Array.isArray(msg) ? msg.map(h).filter(Boolean) : h(msg);
  if (!out || (Array.isArray(out) && !out.length)) return new Response(null, { status: 202, headers: CORS });
  return Response.json(out, { headers: CORS });
}

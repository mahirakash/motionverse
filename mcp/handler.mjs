// Minimal, dependency-free MCP server logic (JSON-RPC 2.0). Shared by stdio and HTTP transports.
import { DATA, kkSnippet } from './data.mjs';

const FRAMEWORKS = ['html', 'react', 'next', 'vue', 'svelte', 'wc', 'npm'];
const TOOLS = [
  {
    name: 'list_effects',
    description: 'List or search the Motionverse animated background effects. Returns id, name, category, whether it reacts to the cursor, and a short description.',
    inputSchema: { type: 'object', properties: {
      query: { type: 'string', description: 'Optional search words, e.g. "space", "rain", "grid".' },
      category: { type: 'string', enum: ['space', 'particles', 'nature', 'gradients', 'lines', 'grids', 'data'] }
    } }
  },
  {
    name: 'get_effect',
    description: 'Get ready-to-paste, dependency-free code for one effect in the requested framework. html = one paste for plain sites/Webflow/WordPress; react; next (client component); vue (SFC); svelte; wc = web component for Angular and anything else; npm = package usage.',
    inputSchema: { type: 'object', required: ['id'], properties: {
      id: { type: 'string', description: 'Effect id from list_effects, e.g. "black-hole".' },
      framework: { type: 'string', enum: FRAMEWORKS, default: 'html' },
      theme: { type: 'string', enum: ['dark', 'light'], default: 'dark', description: 'Default colour and background preset.' },
      color: { type: 'string', description: 'Hex colour, e.g. "#5ee6a8".' },
      bg: { type: 'string', description: 'Hex background or "transparent".' },
      speed: { type: 'number', description: '0.2 to 3, default 1.' },
      density: { type: 'number', description: '0.3 to 2, default 1.' },
      text: { type: 'string', description: 'Only for word-swarm.' }
    } }
  }
];

const text = (t) => ({ content: [{ type: 'text', text: t }] });

function callTool(name, a = {}) {
  if (name === 'list_effects') {
    const q = (a.query || '').toLowerCase();
    const list = DATA.effects.filter((f) => (!a.category || f.cat === a.category) && (!q || (f.id + ' ' + f.name + ' ' + f.tags + ' ' + f.cat + ' ' + f.desc).toLowerCase().includes(q.trim())));
    return text(list.length ? list.map((f) => `${f.id} — ${f.name} [${f.cat}${f.i ? ', interactive' : ''}]: ${f.desc}`).join('\n') : 'No effects match. Call list_effects with no arguments to see all.');
  }
  if (name === 'get_effect') {
    const f = DATA.effects.find((e) => e.id === a.id || e.fn === a.id);
    if (!f) return { ...text(`Unknown effect "${a.id}". Call list_effects to see valid ids.`), isError: true };
    const fw = FRAMEWORKS.includes(a.framework) ? a.framework : 'html';
    const preset = f[a.theme === 'light' ? 'light' : 'dark'];
    const o = { color: a.color || preset.color, bg: a.bg || preset.bg, speed: a.speed ?? 1, density: a.density ?? 1 };
    if (f.text) o.text = a.text || 'HELLO';
    const code = kkSnippet(f, DATA.core, f.src, o, fw, DATA.pkg);
    const tips = {
      html: 'Paste where the section should appear. Put your own content inside the div; the canvas sits behind it.',
      react: `Save as ${f.fn[0].toUpperCase() + f.fn.slice(1)}.jsx and render it; children appear on top of the animation.`,
      next: 'Save as a client component file (it starts with "use client") and import it from any page or layout.',
      vue: 'Save as a .vue single-file component.',
      svelte: 'Save as a .svelte component.',
      wc: 'Load the script once, then use the tag anywhere. In Angular add CUSTOM_ELEMENTS_SCHEMA.',
      npm: 'Requires the npm package to be published.'
    };
    return text(`${f.name} (${fw})\n${tips[fw]}\n\n${code}`);
  }
  return { ...text(`Unknown tool ${name}`), isError: true };
}

export function handle(msg, onEvent) {
  if (!msg || msg.jsonrpc !== '2.0') return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
  const { id, method, params = {} } = msg;
  if (id === undefined) return null; // notification
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  switch (method) {
    case 'initialize':
      if (onEvent) onEvent({ type: 'mcp_connect', client: params.clientInfo && params.clientInfo.name });
      return ok({ protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'motionverse', version: DATA.version },
        instructions: 'Motionverse is a free library of animated canvas backgrounds. Use list_effects to find one, then get_effect with the user\'s framework to get paste-ready code.' });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: TOOLS });
    case 'tools/call':
      if (onEvent) onEvent({ type: 'mcp_call', tool: params.name, effect: params.arguments && params.arguments.id, fw: params.arguments && params.arguments.framework });
      return ok(callTool(params.name, params.arguments));
    default: return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
  }
}

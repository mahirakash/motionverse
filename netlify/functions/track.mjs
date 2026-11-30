import { record, metaFrom } from '../../server/analytics.mjs';
export default async (req, context) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  let ev; try { ev = await req.json(); } catch { return new Response('bad json', { status: 400 }); }
  const ok = await record(ev, metaFrom(req, context));
  return new Response(null, { status: ok ? 204 : 400 });
};
export const config = { path: '/api/track' };

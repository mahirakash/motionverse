import { login } from '../../server/auth.mjs';
export default async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'Use POST' }, { status: 405 });
  let body = {}; try { body = await req.json(); } catch { }
  const r = await login(body.user, body.pass);
  return Response.json(r.token ? { token: r.token, exp: r.exp } : { error: r.error }, { status: r.token ? 200 : r.status, headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/login' };

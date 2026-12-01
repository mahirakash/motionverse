import { stats } from '../../server/analytics.mjs';
import { verify } from '../../server/auth.mjs';
export default async (req) => {
  if (!verify(req)) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  const days = +new URL(req.url).searchParams.get('days') || 30;
  return Response.json(await stats(days), { headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/stats' };

import { stats } from '../../server/analytics.mjs';
export default async (req) => {
  const key = (typeof Netlify !== 'undefined' && Netlify.env.get('MOTIONVERSE_ADMIN_KEY')) || process.env.MOTIONVERSE_ADMIN_KEY;
  if (!key || req.headers.get('x-admin-key') !== key) return Response.json({ error: 'Wrong admin key' }, { status: 401 });
  const days = +new URL(req.url).searchParams.get('days') || 30;
  return Response.json(await stats(days), { headers: { 'cache-control': 'no-store' } });
};
export const config = { path: '/api/stats' };

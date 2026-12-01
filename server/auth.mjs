// Admin sign-in: ID + password from environment variables, signed session tokens (12 h).
import crypto from 'node:crypto';

const env = (k) => (typeof Netlify !== 'undefined' && Netlify.env.get(k)) || process.env[k] || '';
const TTL = 12 * 3600 * 1000;

function secret() {
  const s = env('MOTIONVERSE_ADMIN_SECRET') || (env('MOTIONVERSE_ADMIN_PASSWORD') + '|' + env('MOTIONVERSE_ADMIN_USER') + '|motionverse');
  return crypto.createHash('sha256').update(s).digest();
}
function same(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
const sign = (payload) => crypto.createHmac('sha256', secret()).update(payload).digest('base64url');

export function configured() { return !!(env('MOTIONVERSE_ADMIN_USER') && env('MOTIONVERSE_ADMIN_PASSWORD')); }

export async function login(user, pass) {
  if (!configured()) return { error: 'Admin sign-in is not set up yet. Add MOTIONVERSE_ADMIN_USER and MOTIONVERSE_ADMIN_PASSWORD in Netlify.', status: 503 };
  const ok = same(String(user || '').trim().toLowerCase(), env('MOTIONVERSE_ADMIN_USER').trim().toLowerCase()) & same(String(pass || ''), env('MOTIONVERSE_ADMIN_PASSWORD'));
  if (!ok) { await new Promise((r) => setTimeout(r, 700)); return { error: 'ID or password is wrong.', status: 401 }; }
  const exp = Date.now() + TTL, payload = `${exp}.${crypto.randomBytes(8).toString('hex')}`;
  return { token: `${payload}.${sign(payload)}`, exp };
}

export function verify(req) {
  const h = req.headers.get('authorization') || '', key = req.headers.get('x-admin-key');
  const legacy = env('MOTIONVERSE_ADMIN_KEY');
  if (key && legacy && same(key, legacy)) return true;
  const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
  const i = tok.lastIndexOf('.'); if (i < 0) return false;
  const payload = tok.slice(0, i), sig = tok.slice(i + 1);
  if (!configured() || !same(sig, sign(payload))) return false;
  return +payload.split('.')[0] > Date.now();
}

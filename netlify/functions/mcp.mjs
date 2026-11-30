import { mcpFetch } from '../../mcp/http.mjs';
import { record, metaFrom } from '../../server/analytics.mjs';
export default (req, context) => mcpFetch(req, { onEvent: (ev) => record(ev, metaFrom(req, context)).catch(() => {}) });
export const config = { path: '/mcp' };

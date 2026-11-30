#!/usr/bin/env node
// stdio transport: newline-delimited JSON-RPC on stdin/stdout.
import { createInterface } from 'node:readline';
import { handle } from './handler.mjs';
const rl = createInterface({ input: process.stdin });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg; try { msg = JSON.parse(line); } catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'); return; }
  const out = Array.isArray(msg) ? msg.map(handle).filter(Boolean) : handle(msg);
  if (out && (!Array.isArray(out) || out.length)) process.stdout.write(JSON.stringify(out) + '\n');
});

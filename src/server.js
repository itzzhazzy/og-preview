import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { buildPreviewModel } from './parser.js';
import { renderPreviewHtml } from './render.js';

export async function loadTargetModel(target) {
  if (/^https?:\/\//i.test(target)) {
    const res = await fetch(target, {
      signal: AbortSignal.timeout(10_000),
      headers: { 'user-agent': 'og-preview/1.0 (+https://github.com/itzzhazzy/og-preview)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${target}`);
    return buildPreviewModel(await res.text(), target);
  }
  const html = await readFile(target, 'utf8');
  return buildPreviewModel(html, `file://${target}`);
}

export function createPreviewServer(target) {
  return http.createServer(async (req, res) => {
    try {
      const model = await loadTargetModel(target);
      if (req.url === '/api/meta') {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(model, null, 2));
        return;
      }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(renderPreviewHtml(model));
    } catch (err) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(`og-preview error: ${err.message}`);
    }
  });
}

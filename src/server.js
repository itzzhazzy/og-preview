import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { buildPreviewModel } from './parser.js';
import { renderPreviewHtml } from './render.js';

export async function loadTargetModel(target) {
  if (/^https?:\/\//i.test(target)) {
    const res = await fetch(target, {
      signal: AbortSignal.timeout(10_000),
      redirect: 'follow',
      headers: { 'user-agent': 'og-preview/1.0 (+https://github.com/itzzhazzy/og-preview)' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${target}`);
    return buildPreviewModel(await res.text(), res.url || target);
  }
  const html = await readFile(target, 'utf8');
  return buildPreviewModel(html, `file://${target}`);
}

export function createPreviewServer(defaultTarget = '') {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');

    if (reqUrl.pathname === '/api/meta') {
      const target = (reqUrl.searchParams.get('url') || defaultTarget || '').trim();
      if (!target) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Provide a ?url=https://... query parameter.' }));
        return;
      }
      try {
        const model = await loadTargetModel(target);
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(model, null, 2));
      } catch (err) {
        res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    if (reqUrl.pathname === '/') {
      let initialModel = null;
      let initialError = '';
      const initialTarget = (reqUrl.searchParams.get('url') || defaultTarget || '').trim();
      if (initialTarget) {
        try {
          initialModel = await loadTargetModel(initialTarget);
        } catch (err) {
          initialError = err.message;
        }
      }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(renderPreviewHtml(initialModel, { initialTarget, initialError }));
      return;
    }

    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });
}

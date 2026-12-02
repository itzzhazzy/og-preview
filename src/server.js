import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { buildPreviewModel } from './parser.js';
import { renderPreviewHtml } from './render.js';

export function normalizeTarget(raw) {
  const target = String(raw || '').trim();
  if (!target) return '';
  if (/^https?:\/\//i.test(target)) return target;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/i.test(target)) {
    return `http://${target}`;
  }
  const looksLikeFile =
    /^(?:\.\.?[\\/]|[\\/]|[A-Za-z]:[\\/])/.test(target) || /\.html?$/i.test(target);
  if (!looksLikeFile && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/.*)?$/.test(target)) {
    return `https://${target}`;
  }
  return target;
}

export async function loadTargetModel(rawTarget) {
  const target = normalizeTarget(rawTarget);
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
      const target = normalizeTarget(reqUrl.searchParams.get('url') || defaultTarget || '');
      if (!target) {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Enter a domain or URL, e.g. youtube.com or http://localhost:3000.' }));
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
      const initialTarget = normalizeTarget(reqUrl.searchParams.get('url') || defaultTarget || '');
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

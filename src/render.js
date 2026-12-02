function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPreviewHtml(model) {
  const imgTag = model.image
    ? `<img src="${esc(model.image)}" alt="OG preview" class="og-img" onerror="this.style.display='none'" />`
    : `<div class="og-img placeholder">No og:image found</div>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>og-preview — ${esc(model.title)}</title>
  <style>
    :root { --bg:#0b0d12; --card:#141821; --line:#262c3a; --text:#eef2ff; --muted:#94a3b8; --accent:#6366f1; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:ui-sans-serif,system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); padding:24px; }
    header { max-width:1120px; margin:0 auto 24px; display:flex; flex-wrap:wrap; gap:12px; justify-content:space-between; align-items:center; }
    .pill { background:var(--card); border:1px solid var(--line); padding:6px 12px; border-radius:999px; font-size:13px; color:var(--muted); }
    .grid { max-width:1120px; margin:0 auto; display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:20px; }
    .panel { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:16px; }
    .label { font-size:12px; text-transform:uppercase; letter-spacing:.08em; color:var(--muted); margin-bottom:12px; }
    .discord { background:#2b2d31; border-left:4px solid ${esc(model.themeColor)}; border-radius:6px; padding:12px; }
    .discord .site { font-size:12px; color:#b5bac1; margin-bottom:4px; }
    .discord .title { color:#00a8fc; font-weight:600; margin-bottom:4px; }
    .discord .desc { font-size:13px; color:#dbdee1; margin-bottom:10px; }
    .x-card { border:1px solid #2f3336; border-radius:14px; overflow:hidden; background:#000; }
    .x-card .meta { padding:10px 12px; }
    .x-card .domain { font-size:12px; color:#71767b; }
    .x-card .title { font-size:14px; font-weight:600; color:#e7e9ea; margin-top:2px; }
    .serp .url { font-size:12px; color:#bdc1c6; }
    .serp .title { font-size:18px; color:#8ab4f8; margin:4px 0; }
    .serp .desc { font-size:13px; color:#9aa0a6; }
    .og-img { width:100%; aspect-ratio:1200/630; object-fit:cover; border-radius:6px; display:block; background:#1e2430; }
    .placeholder { display:flex; align-items:center; justify-content:center; color:var(--muted); font-size:13px; border:1px dashed var(--line); }
    pre { background:#090b10; border:1px solid var(--line); padding:12px; border-radius:8px; overflow:auto; font-size:12px; }
  </style>
</head>
<body>
  <header>
    <div><strong>og-preview</strong> <span class="pill">${esc(model.url)}</span></div>
    <div class="pill">Score: <strong>${model.score}/100</strong> · Missing: ${model.missing.length}</div>
  </header>
  <main class="grid">
    <section class="panel">
      <div class="label">Discord Embed (theme-color: ${esc(model.themeColor)})</div>
      <div class="discord">
        <div class="site">${esc(model.domain)}</div>
        <div class="title">${esc(model.title)}</div>
        <div class="desc">${esc(model.description || 'No description')}</div>
        ${imgTag}
      </div>
    </section>
    <section class="panel">
      <div class="label">X / Twitter (${esc(model.twitterCard)}) &amp; Threads</div>
      <div class="x-card">
        ${imgTag}
        <div class="meta">
          <div class="domain">${esc(model.domain)}</div>
          <div class="title">${esc(model.title)}</div>
        </div>
      </div>
    </section>
    <section class="panel">
      <div class="label">Google Search Snippet</div>
      <div class="serp">
        <div class="url">${esc(model.url)}</div>
        <div class="title">${esc(model.title)}</div>
        <div class="desc">${esc(model.description || 'No meta description provided.')}</div>
      </div>
    </section>
    <section class="panel">
      <div class="label">${model.missing.length ? 'Suggested Meta Fixes' : 'All Core Tags Present'}</div>
      <pre>${esc(model.fixSnippet || '<!-- Complete OpenGraph + Twitter + Discord tags -->')}</pre>
    </section>
  </main>
</body>
</html>`;
}

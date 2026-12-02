function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPreviewHtml(model, opts = {}) {
  const initialJson = JSON.stringify(model ?? null).replace(/</g, '\\u003c');
  const initialTarget = esc(opts.initialTarget || model?.sourceUrl || '');
  const initialError = esc(opts.initialError || '');

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>og-preview — Social &amp; SERP Embed Simulator</title>
  <style>
    :root {
      --bg: #07090e;
      --bg-elev: rgba(16, 20, 30, 0.78);
      --card: #0e131d;
      --card-2: #131926;
      --line: rgba(148, 163, 184, 0.16);
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #6366f1;
      --accent-soft: rgba(99, 102, 241, 0.14);
      --good: #22c55e;
      --warn: #f59e0b;
      --bad: #ef4444;
      --shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }
    html[data-theme="light"] {
      --bg: #f4f6fb;
      --bg-elev: rgba(255, 255, 255, 0.86);
      --card: #ffffff;
      --card-2: #f8fafc;
      --line: rgba(15, 23, 42, 0.11);
      --text: #0f172a;
      --muted: #64748b;
      --accent: #4f46e5;
      --accent-soft: rgba(79, 70, 229, 0.1);
      --shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
      background:
        radial-gradient(900px 420px at 15% -10%, rgba(99, 102, 241, 0.18), transparent 60%),
        radial-gradient(760px 380px at 90% 0%, rgba(14, 165, 233, 0.12), transparent 55%),
        var(--bg);
      color: var(--text);
      padding-bottom: 56px;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(16px);
      background: var(--bg-elev);
      border-bottom: 1px solid var(--line);
    }
    .topbar-inner {
      max-width: 1220px;
      margin: 0 auto;
      padding: 14px 24px;
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      align-items: center;
      justify-content: space-between;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; letter-spacing: -0.02em; }
    .logo-dot {
      width: 28px; height: 28px; border-radius: 8px;
      background: linear-gradient(135deg, #6366f1, #06b6d4);
      display: grid; place-items: center; color: #fff; font-size: 13px; font-weight: 800;
    }
    .url-form {
      flex: 1;
      min-width: 260px;
      max-width: 620px;
      display: flex;
      gap: 8px;
    }
    .url-input {
      flex: 1;
      height: 40px;
      padding: 0 14px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--text);
      font-size: 14px;
      outline: none;
    }
    .url-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
    .btn {
      height: 40px;
      padding: 0 16px;
      border-radius: 10px;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: transform .15s ease, border-color .15s ease;
    }
    .btn:hover { transform: translateY(-1px); border-color: var(--accent); }
    .btn-primary {
      background: linear-gradient(135deg, #6366f1, #4f46e5);
      border-color: transparent;
      color: #fff;
    }
    .container { max-width: 1220px; margin: 24px auto 0; padding: 0 24px; }
    .presets { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 18px; }
    .chip {
      padding: 5px 11px; border-radius: 999px; font-size: 12px;
      border: 1px solid var(--line); background: var(--card); color: var(--muted); cursor: pointer;
    }
    .chip:hover { color: var(--text); border-color: var(--accent); }
    .summary-bar {
      display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between;
      padding: 16px 20px; border-radius: 16px; background: var(--card); border: 1px solid var(--line);
      box-shadow: var(--shadow); margin-bottom: 22px;
    }
    .score-badge {
      padding: 6px 12px; border-radius: 999px; font-weight: 700; font-size: 13px;
      background: var(--accent-soft); color: var(--accent);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
      gap: 20px;
    }
    .panel {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 16px;
      padding: 18px;
      box-shadow: var(--shadow);
    }
    .panel-head {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em;
      color: var(--muted); margin-bottom: 14px;
    }
    /* Platform cards */
    .discord { background: #2b2d31; border-left: 4px solid #5865f2; border-radius: 6px; padding: 12px 14px; color: #dbdee1; }
    .discord .site { font-size: 12px; color: #b5bac1; margin-bottom: 4px; }
    .discord .title { font-size: 15px; font-weight: 600; color: #00a8fc; margin-bottom: 5px; }
    .discord .desc { font-size: 13px; color: #dbdee1; margin-bottom: 10px; line-height: 1.45; }
    .x-card { border: 1px solid #2f3336; border-radius: 16px; overflow: hidden; background: #000; color: #e7e9ea; }
    .x-card .meta { padding: 10px 14px; }
    .x-card .domain { font-size: 12px; color: #71767b; }
    .x-card .title { font-size: 14px; font-weight: 600; margin-top: 2px; }
    .threads-card { border: 1px solid var(--line); border-radius: 14px; overflow: hidden; background: var(--card-2); }
    .threads-card .meta { padding: 12px 14px; }
    .threads-card .domain { font-size: 12px; color: var(--muted); }
    .threads-card .title { font-size: 14px; font-weight: 600; margin-top: 3px; }
    .linkedin-card { border: 1px solid #d0d7de; border-radius: 10px; overflow: hidden; background: #fff; color: #191919; }
    .linkedin-card .meta { padding: 10px 14px; background: #f3f2ef; }
    .linkedin-card .title { font-size: 14px; font-weight: 600; }
    .linkedin-card .domain { font-size: 12px; color: #666; margin-top: 2px; }
    .serp { padding: 4px 2px; }
    .serp .url { font-size: 12px; color: var(--muted); }
    .serp .title { font-size: 19px; color: #60a5fa; margin: 4px 0; font-weight: 500; }
    .serp .desc { font-size: 13px; color: var(--muted); line-height: 1.5; }
    .og-img { width: 100%; aspect-ratio: 1200 / 630; object-fit: cover; display: block; background: #1a202c; }
    .discord .og-img { border-radius: 6px; }
    .placeholder { display: grid; place-items: center; color: var(--muted); font-size: 13px; border: 1px dashed var(--line); }
    pre {
      margin: 0; padding: 14px; border-radius: 10px;
      background: var(--card-2); border: 1px solid var(--line);
      font-size: 12px; overflow: auto; line-height: 1.55;
    }
    .error-box {
      padding: 14px 18px; border-radius: 12px; border: 1px solid rgba(239,68,68,.4);
      background: rgba(239,68,68,.12); color: #fca5a5; margin-bottom: 18px; font-size: 14px;
    }
    .empty-state {
      text-align: center; padding: 56px 24px; border-radius: 18px;
      background: var(--card); border: 1px dashed var(--line); color: var(--muted);
    }
    .tags-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .tags-table td { padding: 7px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
    .tags-table td:first-child { font-weight: 600; color: var(--accent); width: 140px; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span class="logo-dot">OG</span>
        <span>og-preview</span>
      </div>
      <form class="url-form" id="urlForm">
        <input class="url-input" id="urlInput" type="text" placeholder="Enter any URL (e.g. https://axilon.app or http://localhost:3000)" value="${initialTarget}" required />
        <button class="btn btn-primary" type="submit" id="submitBtn">Preview</button>
      </form>
      <button class="btn" id="themeBtn" type="button">Light / Dark</button>
    </div>
  </header>

  <main class="container">
    <div class="presets">
      <span style="font-size:12px;color:var(--muted)">Quick test:</span>
      <button class="chip" type="button" data-url="https://axilon.app">axilon.app</button>
      <button class="chip" type="button" data-url="https://hassan.axilon.app">hassan.axilon.app</button>
      <button class="chip" type="button" data-url="https://llinks.axilon.app">llinks.axilon.app</button>
      <button class="chip" type="button" data-url="https://github.com/itzzhazzy/og-preview">github.com/itzzhazzy/og-preview</button>
    </div>

    <div id="errorBox" class="error-box" style="display:${initialError ? 'block' : 'none'}">${initialError}</div>
    <div id="app"></div>
  </main>

  <script>
    const INITIAL_MODEL = ${initialJson};
    const root = document.documentElement;
    const savedTheme = localStorage.getItem('og-preview-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') root.setAttribute('data-theme', savedTheme);

    document.getElementById('themeBtn').addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('og-preview-theme', next);
    });

    function esc(v) {
      return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function imgMarkup(url) {
      return url
        ? '<img src="' + esc(url) + '" alt="OG preview" class="og-img" onerror="this.outerHTML=\\'<div class=\\\\\\'og-img placeholder\\\\\\'>Image failed to load</div>\\'" />'
        : '<div class="og-img placeholder">No og:image found</div>';
    }

    function render(model) {
      const app = document.getElementById('app');
      if (!model) {
        app.innerHTML = '<div class="empty-state"><h3 style="margin-top:0;color:var(--text)">Enter a URL above to preview social embeds</h3><p>Simulates Discord, X / Twitter, Threads, LinkedIn, and Google Search locally.</p></div>';
        return;
      }
      const img = imgMarkup(model.image);
      const tagRows = Object.entries(model.tags || {})
        .map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>')
        .join('');

      app.innerHTML = \`
        <section class="summary-bar">
          <div>
            <div style="font-weight:700;font-size:15px">\${esc(model.title)}</div>
            <div style="font-size:12px;color:var(--muted);margin-top:2px">\${esc(model.url)}</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center">
            <span class="score-badge">Score: \${model.score}/100</span>
            <span style="font-size:13px;color:var(--muted)">\${model.missing.length} missing tag(s)</span>
          </div>
        </section>

        <section class="grid">
          <article class="panel">
            <div class="panel-head"><span>Discord Embed</span><span>\${esc(model.themeColor)}</span></div>
            <div class="discord" style="border-left-color:\${esc(model.themeColor)}">
              <div class="site">\${esc(model.domain)}</div>
              <div class="title">\${esc(model.title)}</div>
              <div class="desc">\${esc(model.description || 'No description')}</div>
              \${img}
            </div>
          </article>

          <article class="panel">
            <div class="panel-head"><span>X / Twitter</span><span>\${esc(model.twitterCard)}</span></div>
            <div class="x-card">
              \${img}
              <div class="meta">
                <div class="domain">\${esc(model.domain)}</div>
                <div class="title">\${esc(model.title)}</div>
              </div>
            </div>
          </article>

          <article class="panel">
            <div class="panel-head"><span>Threads / Meta</span><span>Link Card</span></div>
            <div class="threads-card">
              \${img}
              <div class="meta">
                <div class="domain">\${esc(model.domain)}</div>
                <div class="title">\${esc(model.title)}</div>
              </div>
            </div>
          </article>

          <article class="panel">
            <div class="panel-head"><span>LinkedIn</span><span>Share Card</span></div>
            <div class="linkedin-card">
              \${img}
              <div class="meta">
                <div class="title">\${esc(model.title)}</div>
                <div class="domain">\${esc(model.domain)}</div>
              </div>
            </div>
          </article>

          <article class="panel">
            <div class="panel-head"><span>Google Search</span><span>SERP</span></div>
            <div class="serp">
              <div class="url">\${esc(model.url)}</div>
              <div class="title">\${esc(model.title)}</div>
              <div class="desc">\${esc(model.description || 'No meta description provided.')}</div>
            </div>
          </article>

          <article class="panel">
            <div class="panel-head">
              <span>\${model.missing.length ? 'Suggested Meta Fixes' : 'All Core Tags Present'}</span>
              \${model.fixSnippet ? '<button class="chip" type="button" id="copyFix">Copy</button>' : ''}
            </div>
            <pre id="fixCode">\${esc(model.fixSnippet || '<!-- Complete OpenGraph + Twitter + Discord tags -->')}</pre>
          </article>
        </section>

        <section class="panel" style="margin-top:20px">
          <div class="panel-head"><span>Extracted Meta Tags (\${Object.keys(model.tags || {}).length})</span></div>
          <table class="tags-table"><tbody>\${tagRows || '<tr><td>(none)</td><td>No meta tags found</td></tr>'}</tbody></table>
        </section>
      \`;

      const copyBtn = document.getElementById('copyFix');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          await navigator.clipboard.writeText(model.fixSnippet);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => (copyBtn.textContent = 'Copy'), 1400);
        });
      }
    }

    async function loadUrl(target) {
      const btn = document.getElementById('submitBtn');
      const errBox = document.getElementById('errorBox');
      errBox.style.display = 'none';
      btn.disabled = true;
      btn.textContent = 'Loading...';
      try {
        const res = await fetch('/api/meta?url=' + encodeURIComponent(target));
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch URL');
        history.replaceState(null, '', '/?url=' + encodeURIComponent(target));
        render(data);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.style.display = 'block';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Preview';
      }
    }

    document.getElementById('urlForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('urlInput').value.trim();
      if (val) loadUrl(val);
    });

    document.querySelectorAll('.chip[data-url]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const url = chip.getAttribute('data-url');
        document.getElementById('urlInput').value = url;
        loadUrl(url);
      });
    });

    render(INITIAL_MODEL);
  </script>
</body>
</html>`;
}

# og-preview

**Preview how your site looks on Discord, X/Twitter, Threads, and Google Search — locally, before you deploy.**

Zero runtime dependencies. Works on `http://localhost:3000`, any live URL, or local `.html` build output.

## Quickstart

```bash
npx og-preview http://localhost:3000
npx og-preview ./dist/index.html --port 4173
npx og-preview https://axilon.app --json
```

## Features

- Live local preview UI for **Discord** (`theme-color` border + embed), **X/Twitter & Threads**, and **Google SERP**
- Resolves relative `og:image` paths against `og:url` or target URL
- Generates copy-ready `<meta>` fix snippets for any missing tags
- Built-in `/api/meta` JSON endpoint and `--json` CLI mode
- Zero dependencies (Node.js >= 20)

## License

MIT

/**
 * Writes the code examples in the docs from one source: the Node.js SDK call.
 *
 * A Markdown file marks an example like this:
 *
 *   <!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"wait": 2000}]} -->
 *   <!-- /example -->
 *
 * This script runs the call on the real SDK with a fake fetch, records the HTTP
 * request it sends, and writes Node.js, cURL and Python tabs between the markers.
 * The cURL and Python bodies are the SDK's own request, so they can't drift.
 *
 *   npm run docs:examples          # rewrite the examples
 *   npm run docs:examples -- --check  # fail when an example is out of date (CI)
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ScrapingAI } from '../../src';

const DOCS = join(__dirname, '..');
const MARKER = /<!-- example: (\{.*?\}) -->[\s\S]*?<!-- \/example -->/g;
const API_KEY = 'YOUR-API-KEY';

interface Spec {
  call: keyof ScrapingAI & string;
  args: unknown[];
  /** Tabs to leave out, such as ["python"] */
  skip?: string[];
}

interface Captured {
  path: string;
  body: Record<string, unknown>;
}

// ---------- literals ----------

const IDENT = /^[A-Za-z_$][\w$]*$/;
const quote = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;

/** A JavaScript literal: single quotes, bare keys, short values on one line */
const js = (value: unknown, indent = 0, expand = false): string => {
  const pad = ' '.repeat(indent);
  const inner = ' '.repeat(indent + 2);
  if (typeof value === 'string') return quote(value);
  if (value === null || typeof value !== 'object') return String(value);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    const items = value.map((v) => js(v, indent + 2));
    const flat = `[${items.join(', ')}]`;
    return flat.length <= 60 && !flat.includes('\n') ? flat : `[\n${items.map((i) => inner + i).join(',\n')},\n${pad}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) return '{}';
  const items = entries.map(([k, v]) => `${IDENT.test(k) ? k : quote(k)}: ${js(v, indent + 2)}`);
  const flat = `{ ${items.join(', ')} }`;
  return !expand && flat.length <= 60 && !flat.includes('\n') ? flat : `{\n${items.map((i) => inner + i).join(',\n')},\n${pad}}`;
};

/** Arguments of a call: on one line when the call fits in 80 columns, else the objects expanded */
const jsArgs = (args: unknown[], prefix: string) => {
  const flat = args.map((a) => js(a)).join(', ');
  if (prefix.length + flat.length + 2 <= 80 && !flat.includes('\n')) return flat;
  return args.map((a) => js(a, 0, typeof a === 'object' && a !== null && !Array.isArray(a))).join(', ');
};

/** A Python literal, 4-space indents */
const py = (value: unknown, indent = 0): string => {
  const pad = ' '.repeat(indent);
  const inner = ' '.repeat(indent + 4);
  if (typeof value === 'string') return quote(value);
  if (value === true) return 'True';
  if (value === false) return 'False';
  if (value === null || value === undefined) return 'None';
  if (typeof value !== 'object') return String(value);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    const items = value.map((v) => py(v, indent + 4));
    const flat = `[${items.join(', ')}]`;
    return flat.length <= 60 && !flat.includes('\n') ? flat : `[\n${items.map((i) => inner + i).join(',\n')},\n${pad}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (!entries.length) return '{}';
  const items = entries.map(([k, v]) => `${quote(k)}: ${py(v, indent + 4)}`);
  const flat = `{${items.join(', ')}}`;
  return flat.length <= 60 && !flat.includes('\n') ? flat : `{\n${items.map((i) => inner + i).join(',\n')},\n${pad}}`;
};

// ---------- the SDK request ----------

const capture = async (spec: Spec): Promise<Captured> => {
  let captured: Captured | undefined;
  const fetch = async (url: string, init: RequestInit) => {
    const path = new URL(url).pathname;
    captured = { path, body: typeof init.body === 'string' ? JSON.parse(init.body) : {} };
    const binary = (path === '/v1/screenshot' || path === '/v1/pdf') && captured.body.responseType !== 'url';
    return binary
      ? new Response(new Uint8Array([0]), { headers: { 'Content-Type': 'image/png' } })
      : new Response(JSON.stringify({ result: { html: '', text: '' }, meta: {}, status: 200 }), {
          headers: { 'Content-Type': 'application/json' },
        });
  };
  const client = new ScrapingAI(API_KEY, { fetch: fetch as typeof globalThis.fetch, retries: 0 });
  await (client[spec.call] as (...a: unknown[]) => Promise<unknown>)(...spec.args);
  if (!captured) throw new Error(`${spec.call} sent no request`);
  return captured;
};

const extensionOf = (c: Captured) => {
  if (c.path === '/v1/pdf') return 'pdf';
  const type = (c.body.options as { type?: string } | undefined)?.type ?? 'png';
  return type === 'jpeg' ? 'jpg' : type;
};

const isBinary = (c: Captured) => (c.path === '/v1/screenshot' || c.path === '/v1/pdf') && c.body.responseType !== 'url';

// ---------- tabs ----------

const nodeTab = (spec: Spec, c: Captured) => {
  const prefix = `const result = await client.${spec.call}(`;
  const call = `await client.${spec.call}(${jsArgs(spec.args, prefix)})`;
  const file = `${c.path === '/v1/pdf' ? 'page' : 'screenshot'}.${extensionOf(c)}`;
  const hosted = c.body.responseType === 'url';

  const lines: Record<string, string> = {
    html: `const html = ${call};\nconsole.log(html);`,
    page: `const { html, status, title } = ${call};\nconsole.log(status, title);`,
    text: `const text = ${call};\nconsole.log(text);`,
    markdown: `const markdown = ${call};\nconsole.log(markdown);`,
    scrape: `const { result } = ${call};\nconsole.log(result);`,
    extract: `const { result } = ${call};\nconsole.log(result);`,
    links: `const { summary, result } = ${call};\nconsole.log(summary);`,
    redirects: `const { finalUrl, redirects } = ${call};\nconsole.log(finalUrl);`,
    sitemap: `const { links } = ${call};\nconsole.log(links.length);`,
    emails: `const emails = ${call};\nconsole.log(emails);`,
    screenshot: hosted
      ? `const { url } = ${call};\nconsole.log(url);`
      : `const image = ${call};\nawait writeFile('${file}', image);`,
    pdf: hosted ? `const { url } = ${call};\nconsole.log(url);` : `const pdf = ${call};\nawait writeFile('${file}', pdf);`,
  };
  const body = lines[spec.call];
  if (!body) throw new Error(`No Node.js template for ${spec.call}`);
  const imports = isBinary(c)
    ? "import { writeFile } from 'node:fs/promises';\nimport { ScrapingAI } from 'scrapingai';"
    : "import { ScrapingAI } from 'scrapingai';";
  return `${imports}\n\nconst client = new ScrapingAI('${API_KEY}');\n\n${body}`;
};

const curlTab = (c: Captured) => {
  const json = JSON.stringify(c.body, null, 2).replace(/'/g, "'\\''");
  const out = isBinary(c) ? ` \\\n  --output ${c.path === '/v1/pdf' ? 'page' : 'screenshot'}.${extensionOf(c)}` : '';
  return [
    `curl -X POST 'https://api.agenty.ai${c.path}' \\`,
    `  -H 'Authorization: Bearer ${API_KEY}' \\`,
    `  -H 'Content-Type: application/json' \\`,
    `  -d '${json}'${out}`,
  ].join('\n');
};

const pythonTab = (c: Captured) => {
  let output: string;
  if (isBinary(c)) {
    output = `with open('${c.path === '/v1/pdf' ? 'page' : 'screenshot'}.${extensionOf(c)}', 'wb') as f:\n    f.write(response.content)`;
  } else {
    const field: Record<string, string> = {
      '/v1/links': "['summary']",
      '/v1/redirects': "['finalUrl']",
      '/v1/sitemap': "['links']",
      '/v1/screenshot': "['url']",
      '/v1/pdf': "['url']",
    };
    output = `print(response.json()${field[c.path] ?? "['result']"})`;
  }
  return [
    'import requests',
    '',
    'response = requests.post(',
    `    'https://api.agenty.ai${c.path}',`,
    `    headers={'Authorization': 'Bearer ${API_KEY}'},`,
    `    json=${py(c.body, 4)},`,
    ')',
    'response.raise_for_status()',
    output,
  ].join('\n');
};

const render = async (spec: Spec) => {
  const c = await capture(spec);
  const skip = new Set(spec.skip ?? []);
  const tabs = [
    ['js', 'Node.js', nodeTab(spec, c)],
    ['bash', 'cURL', curlTab(c)],
    ['python', 'Python', pythonTab(c)],
  ].filter(([lang]) => !skip.has(lang === 'js' ? 'node' : lang === 'bash' ? 'curl' : lang));
  const blocks = tabs.map(([lang, label, code]) => `\`\`\`${lang} [${label}]\n${code}\n\`\`\``).join('\n\n');
  return `::: code-group\n\n${blocks}\n\n:::`;
};

// ---------- files ----------

const markdownFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name.startsWith('.')) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return markdownFiles(path);
    return name.endsWith('.md') ? [path] : [];
  });

(async () => {
  const check = process.argv.includes('--check');
  let stale = 0;
  let count = 0;

  for (const file of markdownFiles(DOCS)) {
    // Line endings don't count: a Windows checkout has CRLF
    const source = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    const parts: string[] = [];
    let last = 0;
    for (const match of source.matchAll(MARKER)) {
      let spec: Spec;
      try {
        spec = JSON.parse(match[1]);
      } catch {
        throw new Error(`${relative(DOCS, file)}: invalid example JSON: ${match[1]}`);
      }
      const code = await render(spec).catch((err) => {
        throw new Error(`${relative(DOCS, file)}: ${spec.call}: ${err.message}`);
      });
      parts.push(source.slice(last, match.index), `<!-- example: ${match[1]} -->\n\n${code}\n\n<!-- /example -->`);
      last = match.index! + match[0].length;
      count++;
    }
    parts.push(source.slice(last));
    const next = parts.join('');
    if (next !== source) {
      stale++;
      if (check) console.error(`Out of date: ${relative(DOCS, file)}`);
      else writeFileSync(file, next);
    }
  }

  if (check && stale) {
    console.error('Run npm run docs:examples and commit the result.');
    process.exit(1);
  }
  console.log(`${count} examples${check ? ' checked' : ` written, ${stale} files changed`}`);
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

import { defineConfig } from 'vitepress';

/** Sidebar links to each option, like an API reference */
const section = (text: string, page: string, items: [string, string][]) => ({
  text,
  collapsed: false,
  items: items.map(([label, anchor]) => ({ text: label, link: `${page}${anchor ? `#${anchor}` : ''}` })),
});

export default defineConfig({
  title: 'scrapingai',
  description:
    'Web scraping API for Node.js: JavaScript rendering, proxies, Markdown for LLMs, AI extraction, screenshots and PDFs.',
  // GitHub Pages serves the project at /scrapingai/; set DOCS_BASE=/ for a custom domain
  base: process.env.DOCS_BASE ?? '/scrapingai/',
  cleanUrls: true,
  lastUpdated: true,
  head: [['meta', { name: 'theme-color', content: '#e8590c' }]],

  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Reference', link: '/reference/browser' },
      {
        text: 'Agenty',
        items: [
          { text: 'Agenty docs', link: 'https://agenty.com/docs' },
          { text: 'REST API reference', link: 'https://agenty.com/docs/api' },
          { text: 'Online tools', link: 'https://agenty.com/tools' },
          { text: 'MCP server', link: 'https://agenty.com/mcp' },
          { text: 'Pricing', link: 'https://agenty.com/pricing' },
        ],
      },
      { text: '1,000 free credits', link: 'https://cloud.agenty.com/signup' },
    ],

    sidebar: [
      {
        text: 'Getting started',
        items: [
          { text: 'Introduction', link: '/guide/getting-started' },
          { text: 'Client options', link: '/guide/client' },
          { text: 'Credits', link: '/guide/credits' },
          { text: 'Errors and retries', link: '/guide/errors' },
        ],
      },
      {
        text: 'AI',
        items: [
          { text: 'Use your own model', link: '/ai/own-model' },
          { text: 'Agent tools', link: '/ai/agent-tools' },
          { text: 'Documents for RAG', link: '/ai/documents' },
          { text: 'MCP server', link: '/ai/mcp' },
        ],
      },
      section('Headless browser', '/reference/browser', [
        ['JavaScript rendering', 'render'],
        ['Wait for a fixed time', 'wait'],
        ['Wait for selector', 'wait-for'],
        ['Wait for browser', 'wait-until'],
        ['Timeout', 'timeout'],
        ['Viewport', 'viewport'],
        ['Device', 'device'],
      ]),
      section('Blocking', '/reference/blocking', [
        ['Block ads', 'block-ads'],
        ['Block trackers', 'block-trackers'],
        ['Block resources', 'block-resources'],
        ['Block URLs', 'block-urls'],
      ]),
      section('JavaScript execution', '/reference/javascript', [
        ['Run JavaScript', 'scripts'],
        ['Load more and wait', 'load-more'],
        ['Add CSS', 'styles'],
        ['Disable JavaScript', 'javascript'],
        ['Mock requests', 'intercept'],
      ]),
      section('Proxies', '/reference/proxies', [
        ['Proxy', 'proxy'],
        ['Geolocation', 'country'],
      ]),
      section('Headers and cookies', '/reference/headers', [
        ['Headers', 'headers'],
        ['User agent', 'user-agent'],
        ['Referer', 'referer'],
        ['Cookies', 'cookies'],
        ['Basic authentication', 'auth'],
      ]),
      section('Response formats', '/reference/formats', [
        ['HTML', 'html'],
        ['HTML with status', 'page'],
        ['Raw HTML', 'raw-html'],
        ['Text', 'text'],
        ['Markdown', 'markdown'],
        ['Inline HTML', 'inline-html'],
      ]),
      section('CSS scraping', '/reference/scrape', [
        ['Rules', 'rules'],
        ['Lists', 'lists'],
        ['Attributes', 'attributes'],
        ['Rule objects', 'rule-objects'],
        ['Typed results', 'typed'],
      ]),
      section('AI extraction', '/reference/extract', [
        ['Prompt', 'prompt'],
        ['Fields', 'fields'],
        ['Long lists', 'truncated'],
      ]),
      section('Screenshots', '/reference/screenshots', [
        ['Full page', 'full-page'],
        ['Element', 'selector'],
        ['Region', 'clip'],
        ['Format and quality', 'type'],
        ['Scroll the page', 'scroll-page'],
        ['Transparent background', 'omit-background'],
        ['Hosted URL', 'hosted'],
      ]),
      section('PDF', '/reference/pdf', [
        ['Paper format', 'format'],
        ['Layout', 'layout'],
        ['Backgrounds and media', 'media'],
        ['Header and footer', 'header-footer'],
        ['HTML to PDF', 'html-to-pdf'],
        ['Hosted URL', 'hosted'],
      ]),
      section('More endpoints', '/reference/endpoints', [
        ['Links', 'links'],
        ['Redirects', 'redirects'],
        ['Sitemap', 'sitemap'],
        ['Emails', 'emails'],
        ['Documents to Markdown', 'parse'],
      ]),
      {
        text: 'Migration',
        collapsed: false,
        items: [{ text: 'From ScrapingBee', link: '/migration/scrapingbee' }],
      },
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/Agenty/scrapingai' },
      { icon: 'npm', link: 'https://www.npmjs.com/package/scrapingai' },
    ],
    search: { provider: 'local' },
    editLink: {
      pattern: 'https://github.com/Agenty/scrapingai/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'A project by <a href="https://agenty.com">Agenty</a>',
    },
    outline: 'deep',
  },
});

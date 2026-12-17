# MCP server

Agenty's MCP server gives AI apps the same scraping tools as this package, with no code. Add it to Claude, Cursor, VS Code or any app that supports remote MCP servers, and the assistant can read pages, scrape with selectors, take screenshots and more.

```
https://api.agenty.ai/mcp
```

It uses the streamable HTTP transport. Sign in with your Agenty account when the app asks, or send your API key as a Bearer token. Calls use the same credits as the API. See [agenty.com/mcp](https://agenty.com/mcp) for setup in more apps.

## Tools

| Tool | What it does |
| --- | --- |
| `get_page_markdown` | A page's main content as Markdown |
| `get_page_html` | A page's rendered HTML |
| `scrape_page` | Values from CSS selectors |
| `extract_data` | Structured data from a prompt, with Agenty's AI |
| `extract_links` | Every link on a page |
| `capture_screenshot` | A screenshot of a page, element or region |
| `generate_pdf` | A PDF of a page |
| `get_accessibility_snapshot` | The page's accessibility tree |
| `trace_redirects` | A URL's redirect chain |
| `get_sitemap_urls` | Page URLs from a sitemap |
| `find_emails` | Email addresses on up to 10 pages |

The server also has tools for Agenty's scraping agents and ready-made datasets.

## Claude Code

```bash
claude mcp add --transport http agenty https://api.agenty.ai/mcp \
  --header "Authorization: Bearer YOUR-API-KEY"
```

## Claude, Claude Desktop and Cursor

In Claude, open Settings, then Connectors, and add a custom connector with the URL above. You sign in with your Agenty account; no key is needed.

In Cursor, add the server to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "agenty": {
      "url": "https://api.agenty.ai/mcp",
      "headers": { "Authorization": "Bearer YOUR-API-KEY" }
    }
  }
}
```

## VS Code

Add it to `.vscode/mcp.json`:

```json
{
  "servers": {
    "agenty": {
      "type": "http",
      "url": "https://api.agenty.ai/mcp",
      "headers": { "Authorization": "Bearer YOUR-API-KEY" }
    }
  }
}
```

## From the Claude API

The Claude API can connect to the MCP server for you with the [MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector). Claude calls the tools on its own, without a tool loop in your code:

```ts
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

const response = await anthropic.beta.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  betas: ['mcp-client-2025-11-20', 'server-side-fallback-2026-07-01'],
  fallbacks: 'default',
  mcp_servers: [
    {
      type: 'url',
      url: 'https://api.agenty.ai/mcp',
      name: 'agenty',
      authorization_token: process.env.AGENTY_API_KEY,
    },
  ],
  tools: [{ type: 'mcp_toolset', mcp_server_name: 'agenty' }],
  messages: [{ role: 'user', content: 'What are the three cheapest products on https://scrapingsandbox.com?' }],
});
```

To call the tools from your own loop instead, with any model, use [agent tools](/ai/agent-tools).

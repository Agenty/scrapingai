---
layout: home

hero:
  name: scrapingai
  text: Web scraping API for Node.js
  tagline: Render JavaScript, use proxies in any country, block ads and get back HTML, Markdown, CSS-selected fields, AI-extracted JSON, screenshots or PDFs. Powered by Agenty.
  actions:
    - theme: brand
      text: Get 1,000 free credits
      link: https://cloud.agenty.com/signup
    - theme: alt
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: API reference
      link: /reference/browser
    - theme: alt
      text: GitHub
      link: https://github.com/Agenty/scrapingai

features:
  - title: Real browser rendering
    details: Load pages in headless Chrome, wait for selectors or network idle, run your own scripts and mock requests. Or skip the browser for 1-credit plain HTTP fetches.
    link: /reference/browser
  - title: Proxies in any country
    details: Route a request through a proxy with proxy true, or pick a country with a 2-letter code. Proxies cost no extra credits.
    link: /reference/proxies
  - title: Markdown for LLMs
    details: Get a page's main content as clean Markdown, with navigation, footers and scripts stripped, ready for RAG pipelines and agents.
    link: /reference/formats#markdown
  - title: CSS and AI extraction
    details: Pull fields with CSS selectors and a compact rule syntax, or describe what you want and let AI return typed JSON.
    link: /reference/scrape
  - title: Bring your own AI model
    details: Extract JSON with Claude, OpenAI, Gemini or a local model on your own key, give your agent scraping tools, or load pages as RAG chunks.
    link: /ai/own-model
  - title: Screenshots and PDFs
    details: Capture full pages, single elements or regions as PNG, JPEG or WebP. Render any URL or your own HTML to PDF.
    link: /reference/screenshots
  - title: Typed, zero dependencies
    details: One small TypeScript package on top of fetch, with retries, backoff, typed errors and credit reporting on every request.
    link: /guide/client
---

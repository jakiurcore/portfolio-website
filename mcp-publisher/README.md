# ajdmjakiur.com blog publisher (remote MCP server)

A Cloudflare Worker that lets ChatGPT, Claude and other MCP clients publish SEO-checked articles to the blog.
Articles are committed as `src/blog/<slug>.md`; the site's GitHub Action rebuilds and deploys, then pings IndexNow.

- MCP URL: https://ajdmjakiur-mcp.lunovadigital031.workers.dev/mcp
- Sign-in: GitHub OAuth; only accounts in `ALLOWED_GITHUB_LOGINS` (wrangler.jsonc) are accepted.
- Tools: get_writing_guide, list_site_pages, check_article, publish_article, get_article, update_article, publish_status.
- SEO rules: `src/seo.ts` (tested in `test/seo.test.ts`). Writing guide: `src/guide.ts`.

## Connect an AI app

Whichever app you use, you add the MCP URL above once, then sign in:
1. A page asks "Allow … to publish to ajdmjakiur.com?". Click **Allow and sign in with GitHub**.
2. On GitHub, click **Authorize**. Use the jakiurcore (or pixelnroot) GitHub account; other accounts are refused.

Sign-in lasts 30 days from your last use; after that the app asks you to sign in again.
Opening the MCP URL in a browser shows "HTTP ERROR 401". That is normal: it is for apps, not people.

### Claude Code (terminal)
```
claude mcp add --transport http -s user ajdm-blog https://ajdmjakiur-mcp.lunovadigital031.workers.dev/mcp
```
Restart Claude Code, type `/mcp`, choose **ajdm-blog** → **Authenticate**, then sign in as above.
(Already added on this computer.)

### Claude.ai (web, desktop and mobile)
1. **Settings** → **Connectors** → **Add custom connector**.
2. Name: `ajdmjakiur blog`. URL: the MCP URL above. Click **Add**, then **Connect**, and sign in.
3. In a chat, turn the connector on from the tools menu (the sliders icon) if it is not already on.

### ChatGPT (web, Plus/Pro/Business)
1. **Settings** → **Apps & Connectors** → **Advanced settings** → turn on **Developer mode**.
2. Back in **Apps & Connectors**, click **Create** (or "Add custom connector").
3. Name: `ajdmjakiur blog`. MCP server URL: the MCP URL above. Authentication: **OAuth**. Tick "I trust this application", then **Create**, and sign in.
4. In a new chat, click **+** → **Developer mode** and pick the connector.
Menu names change often; if they differ, search ChatGPT's help for "developer mode MCP connector".

### Other MCP apps (Cursor, VS Code, etc.)
Add a remote/HTTP MCP server with the MCP URL. Any app that supports MCP OAuth will open the sign-in page.

### How to ask
- "Write a Founders article about pricing a B2B SaaS and save it as a draft."
- "Publish the draft <slug>."
- "Add an FAQ question to <slug>."
- "Is <slug> live yet?"

The AI reads the writing guide, runs the SEO checks, and cannot publish an article that fails them.
The site rebuilds about 1–2 minutes after publishing and pings search engines automatically.

## Renew the repo token (expires 2027-12-05)
Create a new fine-grained token (only jakiurcore/portfolio-website, Contents: Read and write), click its copy icon, then:
```
cd mcp-publisher && wl-paste -n | npx wrangler secret put GITHUB_REPO_TOKEN
```

## Secrets (`npx wrangler secret put NAME`)
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`: a GitHub OAuth App with callback `<MCP origin>/callback`.
- `GITHUB_REPO_TOKEN`: fine-grained token, only jakiurcore/portfolio-website, Contents read/write.
- `CONSENT_SECRET`: random 64 hex chars (already set).

## Develop
- `npm test` — SEO rule tests
- `npx tsc` — type check
- `npx wrangler dev test/dev-entry.ts` — tools without sign-in (needs `.dev.vars`)
- `npx wrangler deploy`

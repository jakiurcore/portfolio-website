# ajdmjakiur.com blog publisher (remote MCP server)

A Cloudflare Worker that lets ChatGPT, Claude and other MCP clients publish SEO-checked articles to the blog.
Articles are committed as `src/blog/<slug>.md`; the site's GitHub Action rebuilds and deploys, then pings IndexNow.

- MCP URL: https://ajdmjakiur-mcp.lunovadigital031.workers.dev/mcp
- Sign-in: GitHub OAuth; only accounts in `ALLOWED_GITHUB_LOGINS` (wrangler.jsonc) are accepted.
- Tools: get_writing_guide, list_site_pages, check_article, publish_article, get_article, update_article, publish_status.
- SEO rules: `src/seo.ts` (tested in `test/seo.test.ts`). Writing guide: `src/guide.ts`.

## Secrets (`npx wrangler secret put NAME`)
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`: a GitHub OAuth App with callback `<MCP origin>/callback`.
- `GITHUB_REPO_TOKEN`: fine-grained token, only jakiurcore/portfolio-website, Contents read/write.
- `CONSENT_SECRET`: random 64 hex chars (already set).

## Develop
- `npm test` — SEO rule tests
- `npx tsc` — type check
- `npx wrangler dev test/dev-entry.ts` — tools without sign-in (needs `.dev.vars`)
- `npx wrangler deploy`

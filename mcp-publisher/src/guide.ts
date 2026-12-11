import { CATEGORIES } from "./seo.ts";

export const GUIDE = `# Writing guide for ajdmjakiur.com

Read this before drafting. The publish tool enforces the hard rules and returns errors you must fix.

## Who reads this blog and why it exists
- Author: AJDM Jakiur Rahman, senior full-stack & DevOps engineer, working remotely with clients in the UK, EU, USA and the Gulf. Larger builds with his team at Lunova Digital.
- Readers we want: founders, CTOs, product owners and operations leads who may HIRE him. Every article should leave a buyer thinking "this person knows exactly what they are doing".
- Never mention a city or country for the author (no Dhaka, no Bangladesh). Say "remote" or "worldwide" if location matters.

## Categories (pick exactly one)
${CATEGORIES.map((c) => `- ${c}`).join("\n")}

"Founders" is for entrepreneurship content. Keep it tied to building and running a software business, because that is what attracts buyers and keeps the site's topical focus:
- Good: validating a SaaS idea before you build, how to scope an MVP, hiring a remote developer vs an agency, what a technical co-founder actually does, pricing a B2B SaaS, build vs buy, how to read a developer's quote, surviving your first production outage as a founder.
- Avoid: generic motivation, productivity tips, "10 habits of successful entrepreneurs", news commentary. These attract readers who never buy and dilute the site's authority.

## What makes an article rank (and get cited by ChatGPT, Perplexity, Google AI Overviews)
1. One search intent, one focus keyword. Check list_site_pages first: if an article already targets the keyword, update it instead of writing a competitor to it.
2. Answer first. The lead (30-60 words) directly answers the question in the title. AI assistants lift this paragraph.
3. First-hand experience. Include at least one real detail: a project (client name only if allowed), a number, a mistake and the fix, a screenshot or code that actually ran. Ask the author for these if you do not have them; never invent clients, results or quotes.
4. Depth over length. 1,200-2,000 words for most topics. Concrete steps, real code, real prices or ranges, trade-offs, when NOT to do something.
5. Structure. ## H2 sections (3-8), ### H3 inside them, short paragraphs (2-4 sentences), lists and tables where they help. No # H1 in the body: the title is the H1.
6. Links. 3+ internal links to real pages from list_site_pages, including the matching /services/ page and /contact/ near the end. 1-3 external links to authoritative sources (official docs, standards, studies) for claims and numbers.
7. FAQ. 3-5 questions buyers actually ask, each answered in 30-70 plain words. They are shown on the page and sent to Google as FAQ data.
8. Plain, specific English. No "in today's fast-paced world", "delve", "unlock the power", "game-changer", "seamlessly". Short sentences. British or American spelling, consistently.
9. Dates. Use today's date for new articles. When you substantially update an article, update_article sets "updated" so Google sees fresh content.

## Title, description, slug
- Title: 40-60 characters, focus keyword near the start, a reason to click (a number, a year, an outcome). Do not add "| brand"; the site adds it.
- Description: 120-160 characters, includes the focus keyword, says what the reader will get.
- Slug: 3-6 lowercase words with hyphens, containing the focus keyword. No dates unless the topic is yearly (e.g. "cost-to-build-a-saas-2026").

## Cover image
- 1200x675 (16:9) JPG/PNG/WebP under 1.5 MB, passed as cover_image_url (a public https URL). It becomes the social preview.
- coverAlt describes what the image shows.

## Languages: English, and optionally Bangla
- Every article is written in English first; the English page carries the SEO (title, keyword, slug).
- An article can also have a Bangla version at /bn/blog/<slug>/. Readers switch with an English/বাংলা button, and the site remembers the reader's choice.
- Ask the author once whether they want English only or English + Bangla. Their answer is remembered (see "Language default" at the end of this guide) and used for later articles until they change it. To change it: set_language_default, or pass languages to publish_article.
- The Bangla version is a faithful translation, not a new article: same ## sections in the same order, same tables, diagrams (translate the text inside them), checklists, FAQ items and links. Natural, everyday Bangla; keep common tech terms in English (SaaS, MVP, API, Laravel). Bangla digits are fine in prose.
- Links in the Bangla body: keep the English /services/ and /contact/ links; link another article's /bn/blog/<slug>/ only if that Bangla page exists (list_site_pages shows banglaVersion).
- Same location rule in Bangla: never mention ঢাকা or বাংলাদেশ for the author.

## Workflow
1. get_writing_guide (this) and list_site_pages.
2. Draft. Run check_article and fix every error and as many warnings as possible.
3. Show the draft to the author for real experience and approval. Confirm the language choice (English only, or English + Bangla).
4. publish_article with languages, plus bangla (the translation) when publishing both. Or draft: true to save without publishing. The site rebuilds in about 1-2 minutes; publish_status confirms it is live.
5. To add or fix a Bangla version later: get_article (language: bangla) and publish_bangla_version.

## Body template
\`\`\`markdown
## <The problem, in the reader's words>
Why it matters, what it costs when done wrong. A real example.

## <Step / option 1>
...

## <Step / option 2>
...

## <Costs, timelines or trade-offs>
A table or list with real ranges.

## <Common mistakes / when not to do this>
...

## <What to do next>
Short summary, then a link to the matching [service](/services/...) and to [book a call](/contact/).
\`\`\`
`;

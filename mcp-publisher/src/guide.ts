import { CATEGORIES } from "./seo.ts";

export const GUIDE = `# Writing guide for ajdmjakiur.com

Read this before drafting. The publish tool enforces the hard rules and returns errors you must fix.

## What this blog is (read this first)
The blog's main job is to help founders: teach them how to think like a founder and what to actually do next. Engineering is the second track. The direction is "we help founders": founders learn here first, trust grows, and some of them later build their product with the author.
- Author: AJDM Jakiur Rahman, senior full-stack & DevOps engineer who builds products for founders, working remotely with clients in the UK, EU, USA and the Gulf. Larger builds with his team at Lunova Digital.
- Readers: first-time and early-stage founders, aspiring founders (including engineers who want to start something), and small teams. Second: CTOs and product owners reading the engineering track.
- The promise to the reader: after every article they think differently AND know what to do tomorrow.
- Never mention a city or country for the author (no Dhaka, no Bangladesh, no ঢাকা, no বাংলাদেশ). Say "remote" or "worldwide" if location matters.

## Two tracks
1. Founders (the main track, category "Founders"): how to think and act as a founder. Finding and testing ideas, first customers, doing things that don't scale, pricing, product-market fit, talking to users, focus, fundraising basics, building a team, deciding what to build and what not to, working with developers. Founder thinking from respected sources (Paul Graham, YC, well-known founders and books) explained and applied.
2. Engineering (other categories): practical lessons from building real products, written so a founder can follow the decisions as well as an engineer.

## The founder article formula (the model: "How to Get Startup Ideas" and "Do Things That Don't Scale")
Look at /blog/how-to-get-startup-ideas/ and /blog/do-things-that-dont-scale/ with get_article before writing a founder article. Every founder article has:
1. One big idea, explained plainly. If it comes from someone else's essay, book or talk, say so at the top, link the original, quote at most a line or two, and say clearly which parts are theirs and which are the author's own frameworks and examples.
2. Visuals that teach: at least 2 diagrams, built as inline HTML/SVG (pipelines, before/after, comparison cards, simple charts). Tables for comparisons ("what most people think vs what a founder asks").
3. Concrete examples: well-known companies from the source, plus examples from software, agencies, restaurants, local businesses and SaaS so readers see themselves. Label hypothetical examples as examples, never as real results.
4. Tools the reader keeps: a scorecard, checklist, template (in a text code block), calculator table or decision rule.
5. An action plan: "what to do from tomorrow", usually a 30-day week-by-week plan with ☐ tick boxes.
6. A summary table of the key lessons, and a closing credit to the source.
7. A soft next step at the end: one or two sentences linking the matching /services/ page and /contact/ for founders who are ready to build. Teach first; never turn the article into a sales pitch.
Bad founder content: generic motivation, hustle talk, "10 habits of successful entrepreneurs", news commentary, anything with no action plan.

## Categories (pick exactly one)
${CATEGORIES.map((c) => `- ${c}`).join("\n")}

## What makes an article rank (and get cited by ChatGPT, Perplexity, Google AI Overviews)
1. One search intent, one focus keyword. Check list_site_pages first: if an article already targets the keyword, update it instead of writing a competitor to it.
2. Answer first. The lead (30-60 words) directly answers the question in the title. AI assistants lift this paragraph.
3. First-hand experience. Include at least one real detail: a project (client name only if allowed), a number, a mistake and the fix, a screenshot or code that actually ran, or how the author applies the idea in his own work. Ask the author for these if you do not have them; never invent clients, results or quotes.
4. Depth over length. 1,200-2,000 words for most engineering topics; founder playbooks often run 2,500-4,000 because of the diagrams, tables and plans. Concrete steps, real code, real prices or ranges, trade-offs, when NOT to do something.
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

## Body template (founder playbook)
\`\`\`markdown
## What <source> actually said about <topic>
The idea in one quote or one line, credited and linked. Why most people get it wrong. A one-line promise of what the reader will be able to do.
<pipeline diagram: the whole idea in 4-6 steps>

## <Concept 1, in plain words>
Explanation, a "most people vs a founder" table or a comparison diagram, and an example.

## <Concept 2 ... 5>
Same pattern. Mix famous examples with everyday ones (an agency, a restaurant, a small SaaS).

## <Score it / decide it>
A scorecard, calculator table or decision rule the reader can use today.

## Your 30-day plan
| Week | Focus | Tasks | with ☐ tick boxes, then a template in a text code block.

## Key lessons and what to do next
Summary table, the daily questions to ask, credit to the source, then one or two sentences linking the matching [service](/services/...) and [book a call](/contact/).
\`\`\`

## Body template (engineering)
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

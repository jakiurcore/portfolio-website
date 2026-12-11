// The MCP tools: read the site, check an article, publish or update it.
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { CATEGORIES, checkArticle, checkTranslation, slugify, type Article, type Report, type SiteIndex, type Translation } from "./seo.ts";
import { GitHub, type NewFile } from "./github.ts";
import { GUIDE } from "./guide.ts";
import { fromBanglaMarkdown, fromMarkdown, imageSize, toBanglaMarkdown, toMarkdown, type StoredArticle, type StoredTranslation } from "./post.ts";

export type ToolEnv = {
  SITE_URL: string;
  GITHUB_REPO: string;
  GITHUB_BRANCH: string;
  GITHUB_REPO_TOKEN: string;
  OAUTH_KV: KVNamespace;
};

/* ── Languages ──
   Every article is written in English (it carries the SEO). A Bangla translation can sit
   beside it at /bn/blog/<slug>/. Which of the two the author wants is remembered per
   GitHub login and used as the default until they choose differently. */
export const LANGUAGE_CHOICES = ["english", "english_and_bangla"] as const;
type LanguageChoice = (typeof LANGUAGE_CHOICES)[number];
const LANG_LABEL: Record<LanguageChoice, string> = { english: "English only", english_and_bangla: "English + Bangla" };
const prefKey = (login: string) => `pref:languages:${login.toLowerCase()}`;
async function getLanguageDefault(env: ToolEnv, login: string): Promise<LanguageChoice | null> {
  const v = await env.OAUTH_KV.get(prefKey(login));
  return (LANGUAGE_CHOICES as readonly string[]).includes(v ?? "") ? (v as LanguageChoice) : null;
}
async function setLanguageDefault(env: ToolEnv, login: string, v: LanguageChoice): Promise<void> {
  await env.OAUTH_KV.put(prefKey(login), v);
}
const bnPath = (slug: string) => `src/bn/blog/${slug}.md`;

const MAX_COVER_BYTES = 1_500_000;
const today = () => new Date().toISOString().slice(0, 10);
const text = (t: string, isError = false) => ({ content: [{ type: "text" as const, text: t }], ...(isError ? { isError: true } : {}) });

const faqSchema = z
  .array(z.object({ question: z.string().describe("A real question a buyer would ask, ending with ?"), answer: z.string().describe("30-70 words, plain text") }))
  .max(10);

const banglaSchema = z
  .object({
    title: z.string().describe("Bangla title: a natural translation of the English title. English product names may stay in English."),
    description: z.string().describe("Bangla meta description, about 80-180 characters."),
    lead: z.string().describe("Bangla translation of the lead."),
    body: z
      .string()
      .describe(
        "Bangla translation of the full body in Markdown: same ## sections, tables, diagrams and links as the English body, starting with a ## H2. Keep links to English pages, except /bn/blog/<slug>/ pages that already exist.",
      ),
    category: z.string().optional().describe("Category label in Bangla, e.g. 'ফাউন্ডার'. Display only."),
    keywords: z.array(z.string()).max(8).optional().describe("Topic tags in Bangla (English tech terms like SaaS are fine)."),
    faq: faqSchema.optional().describe("Bangla translation of every FAQ item, in the same order."),
    coverAlt: z.string().optional().describe("Bangla alt text for the cover image."),
  })
  .describe("The Bangla version of the article, shown at /bn/blog/<slug>/ with an English/বাংলা switch.");

type BanglaInput = z.infer<typeof banglaSchema>;

function toTranslation(slug: string, b: BanglaInput): Translation {
  return {
    slug,
    title: b.title.trim(),
    description: b.description.trim(),
    lead: b.lead.trim(),
    body: b.body.trim(),
    category: b.category?.trim(),
    keywords: (b.keywords ?? []).map((k) => k.trim()).filter(Boolean),
    faq: (b.faq ?? []).map((f) => ({ q: f.question.trim(), a: f.answer.trim() })),
    coverAlt: b.coverAlt?.trim(),
  };
}

const articleFields = {
  title: z.string().describe("40-60 characters, focus keyword near the start. No '| brand' suffix."),
  slug: z.string().optional().describe("URL slug: 3-6 lowercase hyphenated words with the focus keyword. Made from the title if omitted."),
  description: z.string().describe("Meta description, 120-160 characters, includes the focus keyword."),
  focusKeyword: z.string().describe("The one search phrase this article should rank for."),
  category: z.enum(CATEGORIES).describe("Exactly one category."),
  keywords: z.array(z.string()).max(8).optional().describe("2-6 topic tags shown on the post and blog index, e.g. ['Laravel', 'Multi-Tenancy']."),
  lead: z.string().describe("30-60 word answer-first summary shown at the top. AI assistants quote this."),
  body: z.string().describe("Article body in Markdown, starting with a ## H2. No front matter, no # H1."),
  faq: faqSchema.optional(),
  coverImageUrl: z.string().url().optional().describe("Public https URL of a 1200x675 JPG/PNG/WebP under 1.5 MB. It is copied into the site."),
  coverAlt: z.string().optional().describe("Alt text for the cover image."),
  date: z.string().optional().describe("Publish date YYYY-MM-DD. Defaults to today."),
};

type ArticleInput = {
  title: string;
  slug?: string;
  description: string;
  focusKeyword: string;
  category: (typeof CATEGORIES)[number];
  keywords?: string[];
  lead: string;
  body: string;
  faq?: { question: string; answer: string }[];
  coverImageUrl?: string;
  coverAlt?: string;
  date?: string;
};

function toArticle(i: ArticleInput): Article {
  return {
    title: i.title.trim(),
    slug: (i.slug?.trim() || slugify(i.title)).toLowerCase(),
    description: i.description.trim(),
    focusKeyword: i.focusKeyword.trim(),
    category: i.category,
    keywords: (i.keywords ?? []).map((k) => k.trim()).filter(Boolean),
    lead: i.lead.trim(),
    body: i.body.trim(),
    faq: (i.faq ?? []).map((f) => ({ q: f.question.trim(), a: f.answer.trim() })),
    coverAlt: i.coverAlt?.trim(),
    date: i.date?.trim() || today(),
  };
}

function formatReport(r: Report): string {
  const lines = [`SEO score: ${r.score}/100 — ${r.ok ? "ready to publish" : `${r.errors.length} error(s) block publishing`}`];
  if (r.errors.length) lines.push("", "Errors (must fix):", ...r.errors.map((e) => `- ${e}`));
  if (r.warnings.length) lines.push("", "Warnings (fix to rank better):", ...r.warnings.map((w) => `- ${w}`));
  lines.push("", `Stats: ${Object.entries(r.stats).map(([k, v]) => `${k}=${v}`).join(", ")}`);
  return lines.join("\n");
}

async function loadSite(env: ToolEnv): Promise<SiteIndex> {
  const res = await fetch(`${env.SITE_URL}/site-index.json?t=${Date.now()}`, { headers: { "User-Agent": "ajdmjakiur-mcp-publisher" } });
  if (!res.ok) throw new Error(`Could not load ${env.SITE_URL}/site-index.json (${res.status})`);
  return res.json();
}

async function fetchCover(url: string, slug: string): Promise<{ file: NewFile; path: string; notes: string[] } | { error: string }> {
  if (!url.startsWith("https://")) return { error: "coverImageUrl must be an https URL." };
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) return { error: `Could not download the cover image (${res.status}).` };
  const len = Number(res.headers.get("content-length") ?? 0);
  if (len > MAX_COVER_BYTES) return { error: `Cover image is ${(len / 1e6).toFixed(1)} MB; compress it below 1.5 MB.` };
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length > MAX_COVER_BYTES) return { error: `Cover image is ${(bytes.length / 1e6).toFixed(1)} MB; compress it below 1.5 MB.` };
  const info = imageSize(bytes);
  if (!info) return { error: "Cover must be a JPG, PNG or WebP image." };
  const notes: string[] = [];
  const ratio = info.width / info.height;
  if (info.width < 1200) notes.push(`Cover is ${info.width}px wide; 1200px or more looks sharp in social previews.`);
  if (Math.abs(ratio - 16 / 9) > 0.08) notes.push(`Cover is ${info.width}x${info.height}; 16:9 (1200x675) avoids cropping in previews.`);
  const path = `assets/images/blog/${slug}.${info.type}`;
  return { file: { path, bytes }, path: `/${path}`, notes };
}

export function createServer(env: ToolEnv, user: { login: string }) {
  const server = new McpServer({ name: "ajdmjakiur-blog", version: "1.0.0" });
  const gh = new GitHub(env);

  server.registerTool(
    "get_writing_guide",
    {
      title: "Writing guide",
      description: "The editorial and SEO rules for ajdmjakiur.com: audience, categories (including Founders/entrepreneurship), structure, linking, FAQ and image rules. Read this before drafting an article.",
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () => {
      const d = await getLanguageDefault(env, user.login);
      return text(
        `${GUIDE}\n## Language default for ${user.login}\n${
          d
            ? `${LANG_LABEL[d]} (remembered from their last choice). Use it unless the author says otherwise; mention it when you show the draft so they can change it.`
            : "Not set yet. Before publishing, ask the author: English only, or English and Bangla?"
        }\n`,
      );
    },
  );

  server.registerTool(
    "list_site_pages",
    {
      title: "List site pages",
      description: "All published articles (URL, title, category, focus keyword, date) and other pages such as services and contact. Use it to pick internal links and to avoid writing a second article for a keyword that is already covered.",
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async () => {
      const site = await loadSite(env);
      const drafts = (await gh.list("src/blog")).filter((f) => f.name.endsWith(".md")).map((f) => f.name.replace(/\.md$/, ""));
      const live = new Set(site.posts.map((p) => p.url));
      const pending = drafts.filter((s) => !live.has(`/blog/${s}/`));
      const bn = new Set((await gh.list("src/bn/blog")).filter((f) => f.name.endsWith(".md")).map((f) => `/blog/${f.name.replace(/\.md$/, "")}/`));
      const langDefault = await getLanguageDefault(env, user.login);
      return text(
        JSON.stringify(
          {
            languageDefault: langDefault ? LANG_LABEL[langDefault] : "not set: ask the author (English only, or English + Bangla)",
            posts: site.posts.map((p) => (bn.has(p.url) ? { ...p, banglaVersion: `/bn${p.url}` } : p)),
            pages: site.pages.filter((p) => !p.url.startsWith("/bn/")),
            ...(pending.length ? { draftsOrNotYetLive: pending.map((s) => `/blog/${s}/`) } : {}),
          },
          null,
          1,
        ),
      );
    },
  );

  server.registerTool(
    "check_article",
    {
      title: "Check article SEO",
      description: "Score a draft against the site's SEO and quality rules without publishing. Returns errors (block publishing) and warnings (fix to rank better). Run it, fix, and run again.",
      inputSchema: z.object({ ...articleFields, isUpdate: z.boolean().optional().describe("true when checking changes to an existing article") }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async (input) => {
      const a = toArticle(input);
      if (input.coverImageUrl) a.cover = `/assets/images/blog/${a.slug}.jpg`;
      const r = checkArticle(a, await loadSite(env), { isNew: !input.isUpdate, today: today() });
      return text(`Slug: ${a.slug}\nURL: ${env.SITE_URL}/blog/${a.slug}/\n\n${formatReport(r)}`);
    },
  );

  server.registerTool(
    "publish_article",
    {
      title: "Publish article",
      description: "Publish a new article to ajdmjakiur.com/blog/. Checks SEO first and refuses if there are errors. Commits the Markdown (and cover image) to the site's repository; the site rebuilds and goes live in about 1-2 minutes. Set draft: true to save it without publishing. Only publish after the author has approved the final text.",
      inputSchema: z.object({
        ...articleFields,
        draft: z.boolean().optional().describe("Save without publishing"),
        languages: z
          .enum(LANGUAGE_CHOICES)
          .optional()
          .describe(
            "Which versions to publish: 'english' or 'english_and_bangla'. Ask the author before the first publish. If omitted, the author's remembered choice from their last article is used. Whatever you pass becomes their new default.",
          ),
        bangla: banglaSchema.optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    },
    async (input) => {
      const remembered = await getLanguageDefault(env, user.login);
      const choice: LanguageChoice | null = input.languages ?? (input.bangla ? "english_and_bangla" : remembered);
      if (!choice) {
        return text(
          "Not published yet. Ask the author: should this article go out in English only, or in English and Bangla? Then call publish_article again with languages set (and the bangla translation if they want both). Their answer is remembered as the default for later articles.",
          true,
        );
      }
      if (choice === "english_and_bangla" && !input.bangla) {
        return text(
          `Not published yet. ${input.languages ? "You chose" : "The author's saved default is"} English + Bangla, but no bangla translation was given. Translate the article (title, description, lead, body, FAQ, coverAlt) and pass it as bangla, or confirm with the author and pass languages: "english" to publish English only (that becomes the new default).`,
          true,
        );
      }
      if (choice === "english" && input.bangla) {
        return text('You passed a bangla translation but languages: "english". Use languages: "english_and_bangla" to publish both, or drop bangla.', true);
      }
      const a: StoredArticle = { ...toArticle(input), draft: !!input.draft };
      const mdPath = `src/blog/${a.slug}.md`;
      if ((await gh.exists(mdPath)) || (await gh.exists(`src/blog/${a.slug}/index.html`))) {
        return text(`An article with the slug "${a.slug}" already exists. Use update_article to change it, or pick another slug.`, true);
      }
      const files: NewFile[] = [];
      const notes: string[] = [];
      if (input.coverImageUrl) {
        const c = await fetchCover(input.coverImageUrl, a.slug);
        if ("error" in c) return text(c.error, true);
        files.push(c.file);
        a.cover = c.path;
        notes.push(...c.notes);
      }
      const site = await loadSite(env);
      const r = checkArticle(a, site, { isNew: true, today: today() });
      let bnReport: Report | null = null;
      if (input.bangla) {
        if (await gh.exists(bnPath(a.slug))) return text(`A Bangla file for "${a.slug}" already exists. Use publish_bangla_version to change it.`, true);
        const t: StoredTranslation = { ...toTranslation(a.slug, input.bangla), date: a.date, cover: a.cover, draft: a.draft };
        bnReport = checkTranslation(t, a, site);
        if (r.ok && bnReport.ok) files.push({ path: bnPath(a.slug), text: toBanglaMarkdown(t) });
      }
      if (!r.ok || (bnReport && !bnReport.ok)) {
        return text(`Not published.\n\nEnglish: ${formatReport(r)}${bnReport ? `\n\nBangla: ${formatReport(bnReport)}` : ""}`, true);
      }
      files.push({ path: mdPath, text: toMarkdown(a) });
      const both = !!bnReport;
      const c = await gh.commit(`${a.draft ? "Draft" : "Publish"}: ${a.title}${both ? " (English + Bangla)" : ""}\n\nVia MCP publisher (signed in as ${user.login}).`, files);
      if (choice !== remembered) await setLanguageDefault(env, user.login, choice);
      const url = `${env.SITE_URL}/blog/${a.slug}/`;
      return text(
        [
          a.draft ? `Saved as a draft (not public): ${mdPath}${both ? ` and ${bnPath(a.slug)}` : ""}` : `Published. Live in about 1-2 minutes at ${url}`,
          ...(both && !a.draft ? [`Bangla version: ${env.SITE_URL}/bn/blog/${a.slug}/`] : []),
          `Commit: ${c.url}`,
          `Language default for ${user.login}: ${LANG_LABEL[choice]}${choice !== remembered ? " (saved)" : ""}.`,
          "",
          both ? `English: ${formatReport(r)}\n\nBangla: ${formatReport(bnReport!)}` : formatReport(r),
          ...(notes.length ? ["", "Cover image notes:", ...notes.map((n) => `- ${n}`)] : []),
          "",
          a.draft ? "Publish it later with update_article and draft: false." : "Next: call publish_status to confirm it is live, then share the URL on LinkedIn.",
        ].join("\n"),
      );
    },
  );

  server.registerTool(
    "get_article",
    {
      title: "Get article",
      description: "Read an article published through this tool (its fields and Markdown body), in English or its Bangla version, to review, translate or update it.",
      inputSchema: z.object({
        slug: z.string(),
        language: z.enum(["english", "bangla"]).optional().describe("Default english."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ slug, language }) => {
      if (language === "bangla") {
        const bn = await gh.readText(bnPath(slug));
        if (bn === null) return text(`"${slug}" has no Bangla version yet. Create one with publish_bangla_version.`, true);
        return text(JSON.stringify({ language: "bangla", url: `/bn/blog/${slug}/`, ...fromBanglaMarkdown(slug, bn) }, null, 1));
      }
      const src = await gh.readText(`src/blog/${slug}.md`);
      if (src === null) {
        const legacy = await gh.exists(`src/blog/${slug}/index.html`);
        return text(legacy ? `"${slug}" is an older hand-written HTML article; edit it in the repository, not through this tool.` : `No article with slug "${slug}".`, true);
      }
      const hasBangla = await gh.exists(bnPath(slug));
      return text(JSON.stringify({ language: "english", hasBanglaVersion: hasBangla, ...fromMarkdown(slug, src) }, null, 1));
    },
  );

  server.registerTool(
    "update_article",
    {
      title: "Update article",
      description: "Change an existing article: pass the slug and only the fields to change. Sets the 'updated' date (unless minor: true) so search engines see fresh content. Checks SEO again and refuses if there are errors. Also publishes a draft when draft: false.",
      inputSchema: z.object({
        slug: z.string(),
        title: articleFields.title.optional(),
        description: articleFields.description.optional(),
        focusKeyword: articleFields.focusKeyword.optional(),
        category: articleFields.category.optional(),
        keywords: articleFields.keywords,
        lead: articleFields.lead.optional(),
        body: articleFields.body.optional(),
        faq: faqSchema.optional(),
        coverImageUrl: articleFields.coverImageUrl,
        coverAlt: articleFields.coverAlt,
        draft: z.boolean().optional(),
        minor: z.boolean().optional().describe("true for typo fixes: keeps the updated date unchanged"),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    },
    async (input) => {
      const mdPath = `src/blog/${input.slug}.md`;
      const src = await gh.readText(mdPath);
      if (src === null) return text(`No Markdown article with slug "${input.slug}". Only articles published through this tool can be updated here.`, true);
      const cur = fromMarkdown(input.slug, src);
      const wasDraft = !!cur.draft;
      const a: StoredArticle = {
        ...cur,
        ...(input.title !== undefined ? { title: input.title.trim() } : {}),
        ...(input.description !== undefined ? { description: input.description.trim() } : {}),
        ...(input.focusKeyword !== undefined ? { focusKeyword: input.focusKeyword.trim() } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.keywords !== undefined ? { keywords: input.keywords } : {}),
        ...(input.lead !== undefined ? { lead: input.lead.trim() } : {}),
        ...(input.body !== undefined ? { body: input.body.trim() } : {}),
        ...(input.faq !== undefined ? { faq: input.faq.map((f) => ({ q: f.question.trim(), a: f.answer.trim() })) } : {}),
        ...(input.coverAlt !== undefined ? { coverAlt: input.coverAlt.trim() } : {}),
        ...(input.draft !== undefined ? { draft: input.draft } : {}),
      };
      // Publishing a draft: it goes out with today's date.
      if (wasDraft && a.draft === false) a.date = today();
      else if (!input.minor && !a.draft) a.updated = today();
      const files: NewFile[] = [];
      const notes: string[] = [];
      if (input.coverImageUrl) {
        const c = await fetchCover(input.coverImageUrl, a.slug);
        if ("error" in c) return text(c.error, true);
        files.push(c.file);
        a.cover = c.path;
        notes.push(...c.notes);
      }
      const r = checkArticle(a, await loadSite(env), { isNew: false, today: today() });
      if (!r.ok) return text(`Not updated.\n\n${formatReport(r)}`, true);
      files.push({ path: mdPath, text: toMarkdown(a) });
      const bnSrc = await gh.readText(bnPath(a.slug));
      if (bnSrc !== null && input.draft !== undefined) {
        // Keep the Bangla page's draft state in step with the English one.
        const t = fromBanglaMarkdown(a.slug, bnSrc);
        if (!!t.draft !== !!a.draft) files.push({ path: bnPath(a.slug), text: toBanglaMarkdown({ ...t, draft: a.draft, date: a.draft ? t.date : a.date }) });
      }
      const verb = wasDraft && !a.draft ? "Publish" : "Update";
      const c = await gh.commit(`${verb}: ${a.title}\n\nVia MCP publisher (signed in as ${user.login}).`, files);
      return text(
        [
          a.draft ? "Draft saved (still not public)." : `${verb === "Publish" ? "Published" : "Updated"}. Live in about 1-2 minutes at ${env.SITE_URL}/blog/${a.slug}/`,
          `Commit: ${c.url}`,
          "",
          formatReport(r),
          ...(notes.length ? ["", "Cover image notes:", ...notes.map((n) => `- ${n}`)] : []),
          ...(bnSrc !== null && (input.body !== undefined || input.title !== undefined || input.lead !== undefined || input.faq !== undefined)
            ? ["", "This article has a Bangla version. Update it to match with publish_bangla_version (read it first with get_article language: bangla)."]
            : []),
        ].join("\n"),
      );
    },
  );

  server.registerTool(
    "publish_bangla_version",
    {
      title: "Publish Bangla version",
      description:
        "Add or update the Bangla translation of an existing English article, shown at ajdmjakiur.com/bn/blog/<slug>/ with an English/বাংলা switch. To create one, pass the full translation. To update, pass only the fields that change. Remembers English + Bangla as the author's default for later articles.",
      inputSchema: z.object({
        slug: z.string().describe("Slug of the English article."),
        title: banglaSchema.shape.title.optional(),
        description: banglaSchema.shape.description.optional(),
        lead: banglaSchema.shape.lead.optional(),
        body: banglaSchema.shape.body.optional(),
        category: banglaSchema.shape.category,
        keywords: banglaSchema.shape.keywords,
        faq: banglaSchema.shape.faq,
        coverAlt: banglaSchema.shape.coverAlt,
        minor: z.boolean().optional().describe("true for typo fixes: keeps the updated date unchanged"),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    async (input) => {
      const enSrc = await gh.readText(`src/blog/${input.slug}.md`);
      if (enSrc === null) return text(`No English Markdown article "${input.slug}". Publish the English version first.`, true);
      const en = fromMarkdown(input.slug, enSrc);
      const curSrc = await gh.readText(bnPath(input.slug));
      const cur = curSrc === null ? null : fromBanglaMarkdown(input.slug, curSrc);
      if (!cur) {
        const missing = (["title", "description", "lead", "body"] as const).filter((k) => !input[k]);
        if (missing.length) return text(`No Bangla version exists yet, so give the full translation. Missing: ${missing.join(", ")}.`, true);
      }
      const pick = <T,>(v: T | undefined, old: T | undefined) => (v !== undefined ? v : old);
      const t: StoredTranslation = {
        slug: input.slug,
        title: pick(input.title?.trim(), cur?.title) ?? "",
        description: pick(input.description?.trim(), cur?.description) ?? "",
        lead: pick(input.lead?.trim(), cur?.lead) ?? "",
        body: pick(input.body?.trim(), cur?.body) ?? "",
        category: pick(input.category?.trim(), cur?.category),
        keywords: pick(input.keywords, cur?.keywords),
        faq: input.faq ? input.faq.map((f) => ({ q: f.question.trim(), a: f.answer.trim() })) : cur?.faq,
        coverAlt: pick(input.coverAlt?.trim(), cur?.coverAlt),
        cover: en.cover,
        date: cur?.date || (en.draft ? today() : en.date),
        updated: cur && !input.minor ? today() : cur?.updated,
        draft: en.draft,
      };
      const r = checkTranslation(t, en, await loadSite(env));
      if (!r.ok) return text(`Not saved.\n\n${formatReport(r)}`, true);
      const c = await gh.commit(`${cur ? "Update" : "Add"} Bangla version: ${en.title}\n\nVia MCP publisher (signed in as ${user.login}).`, [
        { path: bnPath(input.slug), text: toBanglaMarkdown(t) },
      ]);
      const before = await getLanguageDefault(env, user.login);
      if (before !== "english_and_bangla") await setLanguageDefault(env, user.login, "english_and_bangla");
      return text(
        [
          en.draft
            ? `Saved. It goes live together with the English draft.`
            : `${cur ? "Updated" : "Added"}. Live in about 1-2 minutes at ${env.SITE_URL}/bn/blog/${input.slug}/`,
          `Commit: ${c.url}`,
          `Language default for ${user.login}: English + Bangla${before !== "english_and_bangla" ? " (saved)" : ""}.`,
          "",
          formatReport(r),
        ].join("\n"),
      );
    },
  );

  server.registerTool(
    "set_language_default",
    {
      title: "Set language default",
      description:
        "Remember whether the author wants new articles in English only or in English and Bangla. publish_article uses this when languages is not given. Call it when the author states a preference; publishing with languages set also updates it.",
      inputSchema: z.object({ languages: z.enum(LANGUAGE_CHOICES) }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async ({ languages }) => {
      await setLanguageDefault(env, user.login, languages);
      return text(`Saved. New articles from ${user.login} default to: ${LANG_LABEL[languages]}.`);
    },
  );

  server.registerTool(
    "publish_status",
    {
      title: "Publish status",
      description: "Whether the latest site builds succeeded, and (with a slug) whether that article is live yet.",
      inputSchema: z.object({ slug: z.string().optional() }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async ({ slug }) => {
      const runs = await gh.runs(5);
      const lines = ["Recent site builds:", ...runs.map((r) => `- ${r.created} ${r.status}${r.conclusion ? `/${r.conclusion}` : ""}: ${r.title} (${r.url})`)];
      if (runs[0]?.conclusion === "failure") lines.push("", "The latest build FAILED, so the site still shows the previous version. Open the run link to see why.");
      if (slug) {
        const url = `${env.SITE_URL}/blog/${slug}/`;
        const res = await fetch(`${url}?t=${Date.now()}`, { method: "HEAD" });
        lines.push("", `${url} -> ${res.status === 200 ? "LIVE" : `not live yet (HTTP ${res.status})`}`);
        if (await gh.exists(bnPath(slug))) {
          const bn = `${env.SITE_URL}/bn/blog/${slug}/`;
          const b = await fetch(`${bn}?t=${Date.now()}`, { method: "HEAD" });
          lines.push(`${bn} -> ${b.status === 200 ? "LIVE" : `not live yet (HTTP ${b.status})`}`);
        }
      }
      return text(lines.join("\n"));
    },
  );

  return server;
}

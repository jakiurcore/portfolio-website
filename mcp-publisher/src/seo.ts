// SEO and quality checks for an article before it is published.
// Pure functions: no network, so the same rules run in the Worker and in tests.

export const CATEGORIES = [
  "Laravel",
  "WordPress",
  "DevOps",
  "SaaS",
  "System Design",
  "Python Automation",
  "CRM/ERP",
  "Android",
  "AI Engineering",
  "Engineering",
  "Founders",
] as const;

// Location decision: the site positions the author as remote and worldwide.
const FORBIDDEN = [/\bdhaka\b/i, /\bbangladesh(i)?\b/i];

// Phrases that make text read as generic AI output. They cost trust, not rankings directly.
const FLUFF = [
  "in today's fast-paced",
  "in today's digital",
  "in the ever-evolving",
  "ever-changing landscape",
  "delve into",
  "delve deeper",
  "unlock the power",
  "unleash the power",
  "game-changer",
  "game changer",
  "a testament to",
  "navigating the complexities",
  "in conclusion,",
  "it's important to note",
  "it is important to note",
  "look no further",
  "seamlessly integrate",
  "elevate your",
  "embark on",
  "harness the power",
];

export type Faq = { q: string; a: string };

export type Article = {
  title: string;
  slug: string;
  description: string;
  focusKeyword: string;
  category: string;
  keywords?: string[];
  lead: string;
  body: string;
  faq?: Faq[];
  cover?: string; // site path, e.g. /assets/images/blog/x.jpg
  coverAlt?: string;
  date: string; // YYYY-MM-DD
  updated?: string;
};

export type SiteIndex = {
  posts: { url: string; title: string; focusKeyword?: string; category?: string }[];
  pages: { url: string; title: string }[];
};

export type Report = {
  ok: boolean;
  score: number;
  errors: string[];
  warnings: string[];
  stats: Record<string, number | string>;
};

const SITE_HOSTS = ["ajdmjakiur.com", "www.ajdmjakiur.com"];

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ") // code blocks don't count as prose
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_|~-]+/g, " ");
}

export function countWords(s: string): number {
  return plainText(s).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const has = (hay: string, needle: string) => ` ${norm(hay)} `.includes(` ${norm(needle)} `);

function occurrences(hay: string, needle: string): number {
  const h = ` ${norm(hay)} `;
  const n = ` ${norm(needle)} `;
  if (n.trim() === "") return 0;
  let i = 0;
  let c = 0;
  while ((i = h.indexOf(n, i)) !== -1) {
    c++;
    i += n.length - 1;
  }
  return c;
}

function jaccard(a: string, b: string): number {
  const stop = new Set(["a", "an", "the", "to", "of", "for", "in", "and", "or", "how", "what", "with", "your", "on", "vs", "is", "2025", "2026", "2027"]);
  const A = new Set(norm(a).split(" ").filter((w) => w && !stop.has(w)));
  const B = new Set(norm(b).split(" ").filter((w) => w && !stop.has(w)));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

export function headings(md: string): { level: number; text: string }[] {
  const out: { level: number; text: string }[] = [];
  let inCode = false;
  for (const line of md.split("\n")) {
    if (/^\s*```/.test(line)) inCode = !inCode;
    if (inCode) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) out.push({ level: m[1].length, text: m[2] });
  }
  return out;
}

export function links(md: string): string[] {
  const noCode = md.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
  const out: string[] = [];
  for (const m of noCode.matchAll(/(?<!!)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) out.push(m[1]);
  for (const m of noCode.matchAll(/<a\s[^>]*href="([^"]+)"/gi)) out.push(m[1]);
  return out;
}

/** "/blog/x/#part" or "https://ajdmjakiur.com/blog/x" -> "/blog/x/"; null for external links. */
export function internalPath(href: string): string | null {
  let path: string;
  if (href.startsWith("/") && !href.startsWith("//")) path = href;
  else {
    try {
      const u = new URL(href);
      if (!SITE_HOSTS.includes(u.hostname)) return null;
      path = u.pathname;
    } catch {
      return null; // relative or anchor links: checked separately
    }
  }
  path = path.split("#")[0].split("?")[0];
  if (!path.endsWith("/") && !/\.[a-z0-9]+$/i.test(path)) path += "/";
  return path;
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));

export function checkArticle(a: Article, site: SiteIndex, opts: { isNew: boolean; today: string }): Report {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (m: string) => errors.push(m);
  const warn = (m: string) => warnings.push(m);

  const body = a.body ?? "";
  const words = countWords(body);
  const hs = headings(body);
  const h2 = hs.filter((h) => h.level === 2);
  const kw = (a.focusKeyword ?? "").trim();
  const first100 = plainText(body).split(/\s+/).filter(Boolean).slice(0, 100).join(" ");
  const selfUrl = `/blog/${a.slug}/`;

  // --- Title
  const tl = a.title?.trim().length ?? 0;
  if (tl < 20) err(`Title is ${tl} characters; write 40-60 so it says what the reader gets.`);
  else if (tl > 70) err(`Title is ${tl} characters; Google cuts titles near 60. Shorten it to 60 or fewer.`);
  else if (tl > 60) warn(`Title is ${tl} characters; 60 or fewer shows in full on Google.`);
  if (a.title && a.title === a.title.toUpperCase() && /[A-Z]/.test(a.title)) err("Title is all capitals.");
  if (/\|/.test(a.title ?? "")) err('Do not add "| brand" to the title; the site appends "| AJDM Jakiur Rahman" itself.');

  // --- Slug
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug ?? "")) err(`Slug "${a.slug}" must be lowercase words joined by hyphens, e.g. "${slugify(a.title ?? "")}".`);
  if ((a.slug ?? "").length > 60) err(`Slug is ${a.slug.length} characters; keep it under 60.`);
  if ((a.slug ?? "").split("-").length > 7) warn("Slug has more than 7 words; shorter slugs are easier to share and read.");

  // --- Meta description
  const dl = a.description?.trim().length ?? 0;
  if (dl < 70) err(`Description is ${dl} characters; write 120-160 that sell the click.`);
  else if (dl > 200) err(`Description is ${dl} characters; Google cuts it near 160. Keep it to 120-160.`);
  else if (dl < 120 || dl > 160) warn(`Description is ${dl} characters; 120-160 is the sweet spot.`);

  // --- Focus keyword placement
  if (kw.length < 3) err("focusKeyword is required: the one search phrase this article should rank for.");
  else {
    if (!has(a.title, kw)) warn(`Focus keyword "${kw}" is not in the title. Put it there, ideally near the start.`);
    if (!has(a.description, kw)) warn(`Focus keyword "${kw}" is not in the description.`);
    if (!has(`${a.lead} ${first100}`, kw)) warn(`Focus keyword "${kw}" does not appear in the lead or the first 100 words.`);
    if (!h2.some((h) => has(h.text, kw)) && !h2.some((h) => jaccard(h.text, kw) >= 0.5)) warn(`No H2 heading uses the focus keyword "${kw}" or a close variant.`);
    const slugWords = new Set(a.slug.split("-"));
    const kwWords = norm(kw).split(" ").filter((w) => w.length > 2);
    if (kwWords.length && kwWords.filter((w) => slugWords.has(w)).length < Math.ceil(kwWords.length / 2)) warn(`Slug does not contain the main words of "${kw}".`);
    const density = (occurrences(plainText(body), kw) * norm(kw).split(" ").length) / Math.max(words, 1);
    if (density > 0.03) warn(`Focus keyword density is ${(density * 100).toFixed(1)}%; above 3% reads as keyword stuffing. Use synonyms.`);
  }

  // --- Category and keywords
  if (!(CATEGORIES as readonly string[]).includes(a.category)) err(`Category "${a.category}" is not one of: ${CATEGORIES.join(", ")}.`);
  const k = a.keywords ?? [];
  if (k.length < 2 || k.length > 6) warn(`Give 2-6 topic tags (keywords); there are ${k.length}.`);

  // --- Lead (the quotable summary AI assistants and Google lift)
  const lw = countWords(a.lead ?? "");
  if (lw < 15) err("Lead is missing or too short. Write a 30-60 word direct answer to the title's question; AI assistants quote this.");
  else if (lw > 80) warn(`Lead is ${lw} words; 30-60 words is easier to quote.`);

  // --- Body structure
  if (/^\s*---/.test(body)) err("Body starts with front matter (---). Send only the Markdown body; metadata goes in the other fields.");
  if (hs.some((h) => h.level === 1)) err("Body contains an H1 (# heading). The page title is the only H1; start sections at ## (H2).");
  if (words < 600) err(`Body is ${words} words. Articles under 600 words rarely rank; aim for 1,200-2,000 with real detail.`);
  else if (words < 1000) warn(`Body is ${words} words; competitive topics usually need 1,200+.`);
  if (h2.length < 2) err(`Body has ${h2.length} H2 sections; structure it into at least 3 (## Heading).`);
  else if (h2.length < 3) warn("Only 2 H2 sections; 3 or more helps readers and featured snippets.");
  let seenH2 = false;
  for (const h of hs) {
    if (h.level === 2) seenH2 = true;
    if (h.level === 3 && !seenH2) { warn(`H3 "${h.text}" comes before any H2.`); break; }
  }
  const dupes = h2.map((h) => norm(h.text)).filter((t, i, arr) => arr.indexOf(t) !== i);
  if (dupes.length) warn(`Duplicate H2 headings: ${[...new Set(dupes)].join(", ")}.`);
  if (/<\s*(script|iframe|style|form|object|embed)\b/i.test(body)) err("Body contains <script>, <iframe>, <style>, <form> or <embed>. These are not allowed in articles.");
  if (/\{\{|\{%/.test(body.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, ""))) warn("Body has {{ or {% outside code blocks; it is shown as plain text, which is fine if that is intended.");
  const longParas = body
    .replace(/```[\s\S]*?```/g, "")
    .split(/\n\s*\n/)
    .filter((p) => !/^\s*([#>|*-]|\d+\.)/.test(p) && countWords(p) > 120).length;
  if (longParas) warn(`${longParas} paragraph(s) over 120 words; split them for reading on phones.`);

  // --- Images
  for (const m of body.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
    if (!m[1].trim()) err(`Image ${m[2]} has no alt text. Describe what it shows.`);
  }
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt="[^"]+"/i.test(m[0])) err("An <img> tag has no alt text.");
  }

  // --- Links
  const all = links(body);
  const internal: string[] = [];
  const external: string[] = [];
  const known = new Set([...site.posts.map((p) => p.url), ...site.pages.map((p) => p.url), selfUrl]);
  for (const href of all) {
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    const p = internalPath(href);
    if (p) {
      internal.push(p);
      if (!known.has(p) && !/\.[a-z0-9]+$/i.test(p)) err(`Internal link ${href} goes to a page that does not exist. Use list_site_pages for real URLs.`);
    } else if (/^https?:\/\//.test(href)) {
      external.push(href);
      if (href.startsWith("http://")) warn(`External link ${href} uses http; use https.`);
    } else err(`Link "${href}" is not a full URL or a site path starting with /.`);
  }
  const uniqInternal = new Set(internal.filter((p) => p !== selfUrl));
  if (uniqInternal.size === 0) err("No internal links. Link to at least 3 related pages on the site (a service page, other articles, contact).");
  else if (uniqInternal.size < 3) warn(`Only ${uniqInternal.size} internal link(s); link to 3 or more related pages.`);
  if (![...uniqInternal].some((p) => p.startsWith("/services/"))) warn("No link to a /services/ page. Every article should lead readers to the matching service.");
  if (external.length === 0) warn("No external links. Cite 1-3 authoritative sources (official docs, studies) for claims and numbers.");

  // --- Trust and voice
  if (!/\b(I|I've|I'm|I'd|my|we|we've|our)\b/.test(plainText(body))) warn("No first-hand voice (I / we / my). Add real experience: a project, a number, a mistake you fixed. This is what Google's E-E-A-T and AI assistants reward.");
  const lower = `${a.title} ${a.description} ${a.lead} ${body}`.toLowerCase();
  const fluff = FLUFF.filter((f) => lower.includes(f));
  if (fluff.length) warn(`Generic AI phrasing found: "${fluff.join('", "')}". Rewrite in plain, specific words.`);
  const all_text = `${a.title}\n${a.description}\n${a.lead}\n${body}\n${(a.faq ?? []).map((f) => f.q + " " + f.a).join("\n")}\n${(a.keywords ?? []).join(" ")}`;
  if (FORBIDDEN.some((r) => r.test(all_text))) err("Mentions Dhaka or Bangladesh. The site positions you as remote and worldwide; remove the location.");

  // --- FAQ (rendered on the page and as FAQPage structured data)
  const faq = a.faq ?? [];
  if (faq.length === 0) warn("No FAQ. 3-5 real buyer questions with short answers help People Also Ask and AI answers.");
  if (faq.length > 8) warn(`${faq.length} FAQ items; 3-6 is enough.`);
  faq.forEach((f, i) => {
    if (!f.q?.trim().endsWith("?")) err(`FAQ ${i + 1} question must end with "?".`);
    const aw = countWords(f.a ?? "");
    if (aw < 12) err(`FAQ ${i + 1} answer is too short (${aw} words).`);
    else if (aw > 90) warn(`FAQ ${i + 1} answer is ${aw} words; 30-70 is easier to quote.`);
    if (/<[^>]+>/.test(f.a ?? "")) err(`FAQ ${i + 1} answer contains HTML; use plain text.`);
  });

  // --- Cover image
  if (!a.cover) warn("No cover image. Posts with a 1200x675 cover get far more clicks when shared on LinkedIn, X and WhatsApp.");
  else if (!a.coverAlt?.trim()) err("Cover image needs coverAlt text describing it.");

  // --- Dates
  if (!isDate(a.date)) err(`date "${a.date}" must be YYYY-MM-DD.`);
  else if (a.date > opts.today) err(`date ${a.date} is in the future; the site has no scheduler, so it would publish now with a wrong date.`);
  if (a.updated && (!isDate(a.updated) || a.updated < a.date)) err(`updated "${a.updated}" must be YYYY-MM-DD and not before date.`);

  // --- Overlap with existing content (keyword cannibalisation)
  for (const p of site.posts) {
    if (p.url === selfUrl) continue;
    if (kw && p.focusKeyword && norm(p.focusKeyword) === norm(kw)) err(`${p.url} already targets "${kw}". Pick a different focus keyword or update that article instead.`);
    const sim = jaccard(a.title, p.title);
    if (sim >= 0.6) warn(`Title is very close to "${p.title}" (${p.url}). Two near-identical pages compete with each other; differentiate or merge.`);
  }
  if (opts.isNew && site.posts.some((p) => p.url === selfUrl)) err(`An article already lives at ${selfUrl}. Use update_article, or choose another slug.`);

  const score = Math.max(0, 100 - errors.length * 15 - warnings.length * 4);
  return {
    ok: errors.length === 0,
    score,
    errors,
    warnings,
    stats: {
      words,
      readingMinutes: Math.max(1, Math.ceil(words / 220)),
      h2: h2.length,
      internalLinks: uniqInternal.size,
      externalLinks: external.length,
      faq: faq.length,
      titleChars: tl,
      descriptionChars: dl,
    },
  };
}

// ---------------------------------------------------------------------------
// Bangla translations (/bn/blog/<slug>/). The English article carries the SEO
// targeting; the Bangla page is a faithful translation of it, so the checks are
// about completeness and safety rather than keywords.
export type Translation = {
  slug: string; // same slug as the English article
  title: string;
  description: string;
  lead: string;
  body: string;
  category?: string; // display label, e.g. "ফাউন্ডার"
  keywords?: string[];
  faq?: Faq[];
  coverAlt?: string;
};

const BN_FORBIDDEN = [/ঢাকা/, /বাংলাদেশ/];
const hasBangla = (s: string) => /[ঀ-৿]/.test(s);

export function checkTranslation(t: Translation, en: Article | null, site: SiteIndex): Report {
  const errors: string[] = [];
  const warnings: string[] = [];
  const err = (m: string) => errors.push(m);
  const warn = (m: string) => warnings.push(m);
  const body = t.body ?? "";

  if (!en) err(`There is no English article "${t.slug}". Publish the English version first; the Bangla page is its translation.`);
  if (!t.title?.trim()) err("Bangla title is missing.");
  else if (!hasBangla(t.title)) err("Bangla title has no Bangla text. Translate the title.");
  else if (t.title.length > 120) warn(`Bangla title is ${t.title.length} characters; keep it under about 90.`);
  if (/\|/.test(t.title ?? "")) err('Do not add "| brand" to the title.');
  const dl = t.description?.trim().length ?? 0;
  if (dl < 50) err(`Bangla description is ${dl} characters; write a full sentence of 80-180 characters.`);
  else if (dl > 250) warn(`Bangla description is ${dl} characters; keep it under about 180.`);
  if (!t.lead?.trim()) err("Bangla lead is missing. Translate the English lead.");
  if (!hasBangla(body)) err("Bangla body has no Bangla text.");

  const hs = headings(body);
  if (hs.some((h) => h.level === 1)) err("Remove the # H1 from the body; the title is the H1.");
  const firstLine = body.trim().split("\n")[0] ?? "";
  if (!/^##\s/.test(firstLine)) err("Body must start with a ## H2 heading, like the English article.");

  for (const re of [...BN_FORBIDDEN, /\bdhaka\b/i, /\bbangladesh(i)?\b/i]) {
    if (re.test(`${t.title} ${t.description} ${t.lead} ${body}`)) err(`Do not mention the author's city or country (${re.source}). Say "remote" if location matters.`);
  }

  // Links: same rules as English, plus other Bangla pages that exist.
  const known = new Set([...site.posts.map((p) => p.url), ...site.pages.map((p) => p.url), `/bn/blog/${t.slug}/`]);
  let internal = 0;
  for (const href of links(body)) {
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    const p = internalPath(href);
    if (p) {
      internal++;
      if (!known.has(p) && !/\.[a-z0-9]+$/i.test(p)) err(`Internal link ${href} goes to a page that does not exist. Link the English page, or /bn/blog/<slug>/ only if that Bangla page exists.`);
    } else if (!/^https?:\/\//.test(href)) err(`Link "${href}" is not a full URL or a site path starting with /.`);
  }

  if (en) {
    const enH2 = headings(en.body).filter((h) => h.level === 2).length;
    const bnH2 = hs.filter((h) => h.level === 2).length;
    if (bnH2 !== enH2) warn(`English has ${enH2} ## sections, Bangla has ${bnH2}. Translate every section so both versions match.`);
    const enFaq = en.faq?.length ?? 0;
    const bnFaq = t.faq?.length ?? 0;
    if (enFaq && bnFaq !== enFaq) warn(`English has ${enFaq} FAQ items, Bangla has ${bnFaq}. Translate all of them.`);
    const enLinks = links(en.body).filter((h) => internalPath(h)).length;
    if (internal < Math.min(3, enLinks)) warn(`Bangla body has ${internal} internal link(s); keep the English article's links.`);
    if (en.cover && !t.coverAlt) warn("No Bangla coverAlt; the English alt text will be shown. Translate it.");
  }
  for (const f of t.faq ?? []) {
    if (!f.q?.trim() || !f.a?.trim()) err("Every Bangla FAQ item needs a question and an answer.");
  }

  const score = Math.max(0, 100 - errors.length * 20 - warnings.length * 5);
  return { ok: errors.length === 0, score, errors, warnings, stats: { words: countWords(body), h2: hs.filter((h) => h.level === 2).length, internalLinks: internal, faq: t.faq?.length ?? 0 } };
}

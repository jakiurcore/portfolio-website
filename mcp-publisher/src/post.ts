// Turn an Article into the Markdown file Eleventy builds (src/blog/<slug>.md), and back.
import { parse, stringify } from "yaml";
import type { Article, Translation } from "./seo.ts";

export type StoredArticle = Article & { draft?: boolean };

export function toMarkdown(a: StoredArticle): string {
  const fm: Record<string, unknown> = {
    title: a.title,
    description: a.description,
    date: a.date,
    ...(a.updated && a.updated !== a.date ? { updated: a.updated } : {}),
    category: a.category,
    focusKeyword: a.focusKeyword,
    keywords: a.keywords ?? [],
    lead: a.lead,
    ...(a.cover ? { cover: a.cover, coverAlt: a.coverAlt } : {}),
    ...(a.faq?.length ? { faq: a.faq.map((f) => ({ q: f.q.trim(), a: f.a.trim() })) } : {}),
    ...(a.draft ? { draft: true } : {}),
    // Render the body as plain Markdown: no Nunjucks, so {{ }} in code samples stays literal.
    templateEngineOverride: "md",
  };
  const yaml = stringify(fm, { lineWidth: 0 });
  return `---\n${yaml}---\n\n${a.body.trim()}\n`;
}

export function fromMarkdown(slug: string, src: string): StoredArticle {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(src);
  if (!m) throw new Error("File has no front matter");
  const fm = parse(m[1]) ?? {};
  const iso = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : d ? String(d) : undefined);
  return {
    slug,
    title: fm.title ?? "",
    description: fm.description ?? "",
    date: iso(fm.date) ?? "",
    updated: iso(fm.updated),
    category: fm.category ?? "",
    focusKeyword: fm.focusKeyword ?? "",
    keywords: fm.keywords ?? [],
    lead: fm.lead ?? "",
    cover: fm.cover,
    coverAlt: fm.coverAlt,
    faq: fm.faq ?? [],
    draft: !!fm.draft,
    body: m[2].trim(),
  };
}

/** Read width/height from PNG, JPEG or WebP bytes. */
export function imageSize(b: Uint8Array): { type: "png" | "jpg" | "webp"; width: number; height: number } | null {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
    return { type: "png", width: dv.getUint32(16), height: dv.getUint32(20) };
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      const len = dv.getUint16(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: "jpg", height: dv.getUint16(i + 5), width: dv.getUint16(i + 7) };
      }
      i += 2 + len;
    }
    return null;
  }
  if (b.length > 30 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") {
    const chunk = String.fromCharCode(...b.slice(12, 16));
    if (chunk === "VP8X") return { type: "webp", width: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), height: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) };
    if (chunk === "VP8 ") return { type: "webp", width: dv.getUint16(26, true) & 0x3fff, height: dv.getUint16(28, true) & 0x3fff };
    if (chunk === "VP8L") {
      const bits = dv.getUint32(21, true);
      return { type: "webp", width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  return null;
}

// Bangla translation file: src/bn/blog/<slug>.md, linked to /blog/<slug>/ by translationOf.
export type StoredTranslation = Translation & { date: string; updated?: string; cover?: string; draft?: boolean };

export function toBanglaMarkdown(t: StoredTranslation): string {
  const fm: Record<string, unknown> = {
    title: t.title,
    description: t.description,
    date: t.date,
    ...(t.updated && t.updated !== t.date ? { updated: t.updated } : {}),
    translationOf: `/blog/${t.slug}/`,
    ...(t.cover ? { cover: t.cover, coverAlt: t.coverAlt ?? "" } : {}),
    category: t.category || "ব্লগ",
    keywords: t.keywords ?? [],
    lead: t.lead,
    ...(t.faq?.length ? { faq: t.faq.map((f) => ({ q: f.q.trim(), a: f.a.trim() })) } : {}),
    ...(t.draft ? { draft: true } : {}),
    templateEngineOverride: "md",
  };
  return `---\n${stringify(fm, { lineWidth: 0 })}---\n\n${t.body.trim()}\n`;
}

export function fromBanglaMarkdown(slug: string, src: string): StoredTranslation {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(src);
  if (!m) throw new Error("File has no front matter");
  const fm = parse(m[1]) ?? {};
  const iso = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : d ? String(d) : undefined);
  return {
    slug,
    title: fm.title ?? "",
    description: fm.description ?? "",
    date: iso(fm.date) ?? "",
    updated: iso(fm.updated),
    cover: fm.cover,
    coverAlt: fm.coverAlt,
    category: fm.category,
    keywords: fm.keywords ?? [],
    lead: fm.lead ?? "",
    faq: fm.faq ?? [],
    draft: !!fm.draft,
    body: m[2].trim(),
  };
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { checkArticle, slugify, internalPath } from "../src/seo.ts";
import { toMarkdown, fromMarkdown, imageSize } from "../src/post.ts";
import { good, site } from "./fixture.ts";

const opts = { isNew: true, today: "2026-12-06" };

test("a well-formed article passes", () => {
  const r = checkArticle(good, site, opts);
  assert.deepEqual(r.errors, []);
  assert.ok(r.score >= 80, `score ${r.score}: ${r.warnings.join(" | ")}`);
});

test("a weak article gets blocking errors", () => {
  const r = checkArticle(
    { ...good, title: "SaaS", slug: "Bad Slug", description: "short", body: "# Hello\n\nTiny text from Dhaka. [x](/nope/)", lead: "", category: "Random", date: "2030-01-01", faq: [{ q: "No question mark", a: "short" }] },
    site,
    opts,
  );
  const all = r.errors.join("\n");
  for (const s of ["Title is", "Slug", "Description", "H1", "600 words", "Lead", "Category", "future", "Dhaka", "does not exist", 'end with "?"']) {
    assert.ok(all.includes(s), `missing error about ${s}\n${all}`);
  }
  assert.equal(r.ok, false);
});

test("same focus keyword as an existing post is blocked", () => {
  const r = checkArticle({ ...good, focusKeyword: "Cost to build a SaaS" }, site, opts);
  assert.ok(r.errors.some((e) => e.includes("already targets")));
});

test("helpers", () => {
  assert.equal(slugify("How to Validate a SaaS Idea & Win!"), "how-to-validate-a-saas-idea-and-win");
  assert.equal(internalPath("https://ajdmjakiur.com/contact#form"), "/contact/");
  assert.equal(internalPath("https://example.com/x"), null);
});

test("markdown round trip", () => {
  const md = toMarkdown({ ...good, draft: true });
  assert.ok(md.includes("templateEngineOverride: md"));
  const back = fromMarkdown(good.slug, md);
  assert.equal(back.title, good.title);
  assert.equal(back.date, good.date);
  assert.deepEqual(back.faq, good.faq);
  assert.equal(back.draft, true);
  assert.equal(back.body, good.body.trim());
});

test("image size sniffing", () => {
  const png = new Uint8Array(32);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  new DataView(png.buffer).setUint32(16, 1200);
  new DataView(png.buffer).setUint32(20, 675);
  assert.deepEqual(imageSize(png), { type: "png", width: 1200, height: 675 });
});

import { readFileSync } from "node:fs";
import { checkTranslation } from "../src/seo.ts";
import { toBanglaMarkdown, fromBanglaMarkdown } from "../src/post.ts";

test("the published Bangla article round-trips and passes the translation check", () => {
  const enSrc = readFileSync(new URL("../../src/blog/how-to-get-startup-ideas.md", import.meta.url), "utf8");
  const bnSrc = readFileSync(new URL("../../src/bn/blog/how-to-get-startup-ideas.md", import.meta.url), "utf8");
  const en = fromMarkdown("how-to-get-startup-ideas", enSrc);
  const bn = fromBanglaMarkdown("how-to-get-startup-ideas", bnSrc);
  assert.equal(bn.title.startsWith("স্টার্টআপ"), true);
  const again = fromBanglaMarkdown(bn.slug, toBanglaMarkdown(bn));
  assert.deepEqual({ ...again, cover: bn.cover }, bn);
  assert.match(toBanglaMarkdown(bn), /translationOf: \/blog\/how-to-get-startup-ideas\//);
  const siteWith = { ...site, pages: [...site.pages, { url: "/services/saas-development/", title: "SaaS" }, { url: "/services/laravel-development/", title: "Laravel" }, { url: "/services/custom-crm-erp-development/", title: "CRM" }] };
  const r = checkTranslation(bn, en, siteWith);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
});

test("a broken Bangla translation is blocked", () => {
  const r = checkTranslation(
    { slug: "x", title: "English title only", description: "short", lead: "", body: "# Title\n\nঢাকা থেকে লেখা। [x](/nope/)", faq: [{ q: "", a: "" }] },
    null,
    site,
  );
  const all = r.errors.join("\n");
  for (const s of ["no English article", "no Bangla text", "description", "lead", "H1", "ঢাকা", "does not exist", "question and an answer"]) {
    assert.ok(all.includes(s), `missing error about ${s}\n${all}`);
  }
});

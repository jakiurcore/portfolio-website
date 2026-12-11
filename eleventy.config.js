// Eleventy build for ajdmjakiur.com — pages live in src/, static assets stay at the repo root.
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");

// Markdown posts list keywords in front matter; migrated HTML posts only have them in their JSON-LD.
function postKeywords(p) {
  if (Array.isArray(p.data.keywords)) return p.data.keywords;
  const m = /"keywords":\s*"([^"]+)"/.exec(p.data.jsonld || "");
  return m ? m[1].split(/,\s*/).filter(Boolean) : [];
}

module.exports = function (eleventyConfig) {
  const slugify = eleventyConfig.getFilter("slugify");
  // Bangla headings: slugify() would strip every letter, so keep Unicode letters and marks.
  const anchorSlug = (s) =>
    /[\u0980-\u09FF]/.test(s)
      ? s.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s-]/gu, "").replace(/\s+/g, "-").replace(/-+/g, "-")
      : slugify(s);
  eleventyConfig.setLibrary(
    "md",
    markdownIt({ html: true, typographer: true }).use(markdownItAnchor, { level: [2, 3], slugify: anchorSlug, tabIndex: false })
  );

  // Table of contents from the rendered <h2 id="..."> headings.
  eleventyConfig.addFilter("toc", (html = "") =>
    [...html.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], text: m[2].replace(/<[^>]+>/g, "") }))
  );

  // Up to 3 other posts, same category first.
  eleventyConfig.addFilter("related", (posts, url, category) => {
    const others = posts.filter((p) => p.url !== url);
    return [...others.filter((p) => p.data.category === category), ...others.filter((p) => p.data.category !== category)].slice(0, 3);
  });

  // Static files served as-is (paths relative to the repo root).
  for (const p of ["css", "js", "assets", "favicon.svg", "robots.txt", "llms.txt", "humans.txt", "CNAME", ".nojekyll", "me.md", "jakiur.md", "4887b1584ad14d5575ba9be8acfd54ad.txt"]) {
    eleventyConfig.addPassthroughCopy({ [p]: p });
  }

  // RFC 822 date for RSS.
  eleventyConfig.addFilter("rfc822", (d) => new Date(d).toUTCString().replace("GMT", "+0000"));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("longDate", (d, lang) =>
    new Date(d).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
  );
  // Western digits -> Bangla digits.
  eleventyConfig.addFilter("bnNum", (n) => String(n).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[x]));
  eleventyConfig.addFilter("head", (arr, n) => arr.slice(0, n));

  // Rebuild a JSON-LD ItemList from the posts collection so it never goes stale.
  eleventyConfig.addFilter("withPostList", (jsonld, posts, siteUrl) => {
    const d = JSON.parse(jsonld);
    const list = d["@graph"].find((g) => g["@type"] === "ItemList");
    if (list) {
      list.itemListElement = posts.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: siteUrl + p.url,
        name: p.data.ogTitle || p.data.title,
      }));
    }
    return JSON.stringify(d, null, 4);
  });

  // English URL -> its Arabic mirror's URL (or "" when the page has no translation).
  eleventyConfig.addFilter("arVersion", (url, arPages = []) => {
    const hit = arPages.find((p) => p.data.translationOf === url);
    return hit ? hit.url : "";
  });

  // Machine-readable index of articles and pages, read by the MCP publisher for internal links and overlap checks.
  eleventyConfig.addFilter("siteIndex", (all, posts) => {
    const postUrls = new Set(posts.map((p) => p.url));
    const strip = (t = "") => String(t).replace(/\s*\|\s*AJDM Jakiur Rahman\s*$/, "");
    return JSON.stringify({
      posts: posts.map((p) => ({
        url: p.url,
        title: strip(p.data.ogTitle || p.data.title),
        description: p.data.feedDescription || p.data.description,
        category: p.data.category,
        focusKeyword: p.data.focusKeyword || undefined,
        keywords: postKeywords(p),
        date: new Date(p.date).toISOString().slice(0, 10),
        updated: p.data.updated ? new Date(p.data.updated).toISOString().slice(0, 10) : undefined,
      })),
      pages: all
        .filter((p) => p.data.sitemap && !p.data.draft && !p.url.startsWith("/ar/") && !postUrls.has(p.url) && p.url !== "/404.html")
        .map((p) => ({ url: p.url, title: strip(p.data.ogTitle || p.data.title) })),
    });
  });

  // Topic tags with post counts for the blog index, most used first.
  eleventyConfig.addFilter("topicCounts", (posts) => {
    const counts = new Map();
    for (const p of posts) for (const k of postKeywords(p)) counts.set(k, (counts.get(k) || 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  });

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByTag("posts").sort((a, b) => b.date - a.date)
  );
  eleventyConfig.addCollection("sitemap", (api) =>
    api.getAll().filter((p) => p.data.sitemap && !p.data.draft)
  );

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    // Migrated pages are raw HTML: don't run them through a template engine.
    htmlTemplateEngine: false,
    markdownTemplateEngine: "njk",
    templateFormats: ["html", "njk", "md"],
  };
};

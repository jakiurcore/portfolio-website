// Eleventy build for ajdmjakiur.com — pages live in src/, static assets stay at the repo root.
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");

module.exports = function (eleventyConfig) {
  const slugify = eleventyConfig.getFilter("slugify");
  eleventyConfig.setLibrary(
    "md",
    markdownIt({ html: true, typographer: true }).use(markdownItAnchor, { level: [2, 3], slugify: (s) => slugify(s), tabIndex: false })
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
  for (const p of ["css", "js", "assets", "favicon.svg", "robots.txt", "llms.txt", "humans.txt", "CNAME", ".nojekyll", "me.md", "jakiur.md"]) {
    eleventyConfig.addPassthroughCopy({ [p]: p });
  }

  // RFC 822 date for RSS.
  eleventyConfig.addFilter("rfc822", (d) => new Date(d).toUTCString().replace("GMT", "+0000"));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("longDate", (d) =>
    new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
  );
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

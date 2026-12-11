// Bangla translations of blog articles: src/bn/blog/<slug>.md -> /bn/blog/<slug>/.
// Each file names its English original in `translationOf`. They reuse the English
// post defaults but stay out of the "posts" collection (blog list, RSS, site index).
// Collection tags must be plain data: computed tags don't feed collections reliably.
const { tags: _postsTag, ...base } = require("../blog/blog.11tydata.js").eleventyComputed;
const SITE = "https://ajdmjakiur.com";
const prod = process.env.ELEVENTY_ENV === "production";
const words = (raw = "") =>
  raw.replace(/^---[\s\S]*?---/, "").replace(/<[^>]+>|[#*`>_\-\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;

module.exports = {
  lang: "bn",
  ogLocale: "bn_BD",
  tags: ["bn"],
  eleventyComputed: {
    ...base,
    permalink: (d) => (d.draft && prod ? false : `/bn/blog/${d.page.fileSlug}/`),
    eleventyExcludeFromCollections: (d) => (d.draft && prod ? true : d.eleventyExcludeFromCollections),
    headTitle: (d) => `${d.title} | AJDM Jakiur Rahman`,
    waText: () => "Hi%20Jakiur%2C%20I%20read%20your%20Bangla%20article%20and%20want%20to%20discuss%20a%20project",
    // Bangla runs a little slower to read than English.
    readingTime: (d) => Math.max(1, Math.ceil(words(d.page.rawInput) / 180)),
    jsonld: (d) => {
      const g = JSON.parse(require("../blog/blog.11tydata.js").eleventyComputed.jsonld(d));
      const url = `${SITE}/bn/blog/${d.page.fileSlug}/`;
      for (const node of g["@graph"]) {
        if (node["@type"] === "BreadcrumbList") {
          node.itemListElement[0].name = "হোম";
          node.itemListElement[1].name = "ব্লগ";
          node.itemListElement[2].item = url;
        }
        if (node["@type"] === "BlogPosting") {
          node["@id"] = `${url}#article`;
          node.mainEntityOfPage["@id"] = url;
          node.inLanguage = "bn";
          node.translationOfWork = { "@id": `${SITE}${d.translationOf}#article` };
        }
      }
      return JSON.stringify(g, null, 4);
    },
  },
};

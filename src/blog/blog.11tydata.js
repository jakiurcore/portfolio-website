// Defaults for Markdown articles in src/blog/*.md. Migrated HTML posts keep their own front matter.
const SITE = "https://ajdmjakiur.com";
const isMd = (data) => data.page.inputPath.endsWith(".md");
const prod = process.env.ELEVENTY_ENV === "production";

function words(raw = "") {
  return raw.replace(/^---[\s\S]*?---/, "").replace(/<[^>]+>|[#*`>_\-\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
}

module.exports = {
  eleventyComputed: {
    layout: (d) => (isMd(d) ? "layouts/post.njk" : d.layout),
    permalink: (d) => (isMd(d) ? (d.draft && prod ? false : `/blog/${d.page.fileSlug}/`) : d.permalink),
    tags: (d) => (isMd(d) ? (d.draft ? [] : ["posts"]) : d.tags),
    headTitle: (d) => (isMd(d) ? `${d.title} | AJDM Jakiur Rahman` : d.headTitle),
    ogType: (d) => (isMd(d) ? "article" : d.ogType),
    ogImage: (d) => (isMd(d) && d.cover ? SITE + d.cover : d.ogImage),
    ogImageAlt: (d) => (isMd(d) && d.cover ? d.coverAlt : d.ogImageAlt),
    nav: (d) => (isMd(d) ? "blog" : d.nav),
    waText: (d) => (isMd(d) ? "Hi%20Jakiur%2C%20I%20read%20your%20article%20and%20want%20to%20discuss%20a%20project" : d.waText),
    wordCount: (d) => (isMd(d) ? words(d.page.rawInput) : d.wordCount),
    readingTime: (d) => (isMd(d) ? Math.max(1, Math.ceil(words(d.page.rawInput) / 220)) : d.readingTime),
    codeFont: (d) => (isMd(d) ? /```/.test(d.page.rawInput || "") : d.codeFont),
    sitemap: (d) =>
      isMd(d)
        ? { lastmod: new Date(d.updated || d.page.date).toISOString().slice(0, 10), changefreq: "monthly", priority: "0.7" }
        : d.sitemap,
    eleventyExcludeFromCollections: (d) => (isMd(d) && d.draft && prod ? true : d.eleventyExcludeFromCollections),
    jsonld: (d) => {
      if (!isMd(d)) return d.jsonld;
      const url = `${SITE}/blog/${d.page.fileSlug}/`;
      const iso = (x) => new Date(x).toISOString().slice(0, 10);
      const graph = [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog/` },
            { "@type": "ListItem", position: 3, name: d.title, item: url },
          ],
        },
        {
          "@type": "BlogPosting",
          "@id": `${url}#article`,
          headline: d.title,
          description: d.description,
          ...(d.cover ? { image: SITE + d.cover } : {}),
          datePublished: iso(d.page.date),
          dateModified: iso(d.updated || d.page.date),
          author: { "@id": `${SITE}/#person` },
          publisher: { "@id": `${SITE}/#person` },
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          ...(d.keywords ? { keywords: d.keywords.join(", ") } : {}),
          articleSection: d.category,
          inLanguage: "en",
          wordCount: words(d.page.rawInput),
        },
      ];
      if (d.faq && d.faq.length) {
        graph.push({
          "@type": "FAQPage",
          mainEntity: d.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        });
      }
      return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 4);
    },
  },
};

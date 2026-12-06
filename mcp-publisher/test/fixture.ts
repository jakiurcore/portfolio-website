import type { Article, SiteIndex } from "../src/seo.ts";

export const site: SiteIndex = {
  posts: [{ url: "/blog/cost-to-build-a-saas-2026/", title: "How Much Does It Cost to Build a SaaS in 2026?", focusKeyword: "cost to build a saas", category: "SaaS" }],
  pages: [
    { url: "/", title: "Home" },
    { url: "/contact/", title: "Contact" },
    { url: "/services/saas-development/", title: "SaaS Development" },
    { url: "/blog/", title: "Blog" },
  ],
};

const para = (n: number) =>
  Array.from({ length: n }, (_, i) => `On a client project in 2025 we shipped the first version in eight weeks by cutting scope hard; item ${i} shows the trade-off clearly for founders.`).join(" ");

export const good: Article = {
  title: "How to Validate a SaaS Idea Before You Build It",
  slug: "validate-saas-idea",
  description: "A founder's playbook to validate a SaaS idea in two weeks: interviews, a landing page test, pre-sales and the numbers that tell you to build or stop.",
  focusKeyword: "validate a SaaS idea",
  category: "Founders",
  keywords: ["SaaS", "Startup", "MVP"],
  lead: "To validate a SaaS idea, talk to 15 target customers, test a landing page with a clear price, and try to pre-sell before writing code. If fewer than three people pay or commit, change the idea, not the code.",
  body: `## Why you should validate a SaaS idea first
${para(5)}

{{ this stays literal }}

## Step 1: Interview 15 buyers
${para(5)} See [what a build costs](/blog/cost-to-build-a-saas-2026/) and the [YC guide](https://www.ycombinator.com/library).

## Step 2: Test a landing page with a price
${para(5)}

### What counts as a signal
${para(4)}

## When to build the MVP
${para(5)} I can help with [SaaS development](/services/saas-development/) — [book a call](/contact/).

\`\`\`blade
{{ $user->name }} {% raw %}
\`\`\`
`,
  faq: [
    { q: "How long does it take to validate a SaaS idea?", a: "Two to four weeks is enough for most B2B ideas: one week of interviews, one week for a landing page and pricing test, and a week or two to try pre-sales with the warmest leads." },
    { q: "Do I need a prototype to validate?", a: "No. Clickable mockups help in interviews, but money or a signed letter of intent is the real signal. Build the prototype only after people commit." },
  ],
  cover: "/assets/images/blog/validate-saas-idea.jpg",
  coverAlt: "A founder sketching a product plan on a whiteboard",
  date: "2026-12-06",
};

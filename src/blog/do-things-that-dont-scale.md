---
title: "Do Things That Don't Scale: Paul Graham's Playbook"
description: "Do things that don't scale: Paul Graham's playbook for getting your first users by hand, delighting them, and automating only what you've proven works."
date: 2026-12-08
cover: /assets/images/blog/do-things-that-dont-scale.jpg
coverAlt: "Cover for Do Things That Don't Scale: a growth curve from 100 to 14,204 users and three steps, recruit by hand, delight every user, automate what's proven"
category: Founders
focusKeyword: do things that don't scale
keywords:
  - Paul Graham
  - Founders
  - Early Traction
  - MVP
  - SaaS
  - Growth
lead: "Do things that don't scale means getting your first users by hand: recruit them one by one, set them up yourself, give them service no big company could, and do the work manually until you know what is worth automating. Paul Graham's point is that startups take off because founders make them."
faq:
  - q: What does 'do things that don't scale' mean?
    a: "It means doing work by hand in the early days that you could never do for a million users: recruiting customers one at a time, onboarding them yourself, fixing their problems personally and running parts of the service manually. Paul Graham argues this is how startups get started, because growth rarely begins on its own."
  - q: When should I stop doing things manually and automate?
    a: "Automate a task once it repeats often, the workflow has stopped changing, it costs real hours every week, and automation will not make the customer experience worse. A quick check is payback: if the hours saved per week repay the build time within a few weeks, it is usually worth it."
  - q: What is a concierge MVP?
    a: A concierge MVP is a first version where the founder personally delivers the result the product will eventually automate. There may be no software at all. It lets you test whether customers want the outcome and will pay for it before you spend months building the system.
  - q: Is a big launch on Product Hunt enough to get traction?
    a: Rarely. A launch brings attention, not lasting demand. Many products get a spike of signups and then almost no active users a month later. Twenty customers who use the product every week and recommend it are a stronger early signal than a thousand signups who never return.
  - q: How many customers should I talk to each week as a founder?
    a: In the early stage, aim for about ten real customer conversations a week, plus outreach to twice as many prospects. The exact target depends on your market, but if most of your week is code and almost none is customers, the business side of the startup is not moving.
templateEngineOverride: md
---

## What "do things that don't scale" really means

In July 2013 Paul Graham published [Do Things That Don't Scale](https://www.paulgraham.com/ds.html), probably the most quoted piece of advice Y Combinator gives founders. It picks up where his earlier essay on finding ideas stops. Once you have a real problem to solve, how do you get your first users and turn them into growth?

His answer is uncomfortable for engineers: do the work by hand. Recruit users one at a time. Set them up yourself. Give them absurd levels of service. Run parts of the product manually. None of this scales, and that is exactly the point.

> "The most common unscalable thing founders have to do at the start is to recruit users manually. Nearly all startups have to." (Paul Graham)

If you have not read it yet, start with my guide on [how to get startup ideas](/blog/how-to-get-startup-ideas/); this article is the second half of the same story. As before, the concepts and examples about Stripe, Airbnb, Facebook and Meraki are Graham's. The practical framework, calculators and plans are mine.

<div style="border:2px solid #0E0E2C;border-radius:20px;box-shadow:6px 6px 0 #0E0E2C;background:#FFFFFF;padding:20px;margin:0 0 1.8rem">
<div style="font-family:'Space Grotesk',system-ui,sans-serif;font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#3A3A58;margin-bottom:14px">The core loop: manual first, scale last</div>
<div style="display:flex;flex-wrap:wrap;gap:10px">
<div style="flex:1 1 140px;background:#E6EBFF;border:2px solid #0E0E2C;border-radius:12px;padding:12px"><div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#2443E0;font-weight:700">01</div><strong>Build a small MVP</strong></div>
<div style="flex:1 1 140px;background:#FFE6DA;border:2px solid #0E0E2C;border-radius:12px;padding:12px"><div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#B5400F;font-weight:700">02</div><strong>Recruit users by hand</strong></div>
<div style="flex:1 1 140px;background:#FFE6DA;border:2px solid #0E0E2C;border-radius:12px;padding:12px"><div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#B5400F;font-weight:700">03</div><strong>Deliver an exceptional experience</strong></div>
<div style="flex:1 1 140px;background:#EFE6FF;border:2px solid #0E0E2C;border-radius:12px;padding:12px"><div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#5B2BB5;font-weight:700">04</div><strong>Learn and improve</strong></div>
<div style="flex:1 1 140px;background:#DFF5E8;border:2px solid #0E0E2C;border-radius:12px;padding:12px"><div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#0F6B37;font-weight:700">05</div><strong>Automate what's proven</strong></div>
<div style="flex:1 1 140px;background:#0E0E2C;color:#F7F6FF;border:2px solid #0E0E2C;border-radius:12px;padding:12px"><div style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#FF8A57;font-weight:700">06</div><strong style="color:#F7F6FF">Scale the business</strong></div>
</div>
</div>

Every startup has two problems. The **engineering problem** is how to build the product. The **business problem** is why anyone will use it and how you will reach them. Technical founders tend to pour everything into the first and forget the second. This essay is about the second.

## Recruit: get your first users yourself

Graham's first point is that startups rarely take off on their own. Founders make them take off.

### The Collison installation

Stripe's founders, Patrick and John Collison, were famous at YC for what became known as the "Collison installation". When someone agreed to try Stripe, they did not send a link. They said "give me your laptop" and set it up on the spot.

### Passive founder vs active founder

Imagine you have built a restaurant management SaaS. Here are two ways to look for customers:

| Passive founder | Active founder |
| --- | --- |
| Builds a website | Walks into restaurants and meets owners |
| Posts on social media | Gives a live demo at the counter |
| Sends a signup link | Sets up the account and uploads the menu |
| Waits for customers | Follows up with every single one |
| Reads analytics | Watches staff use it during the lunch rush |
| Ships new features | Fixes the problems they actually saw |

The active founder is not just getting customers. They are learning the market faster than any dashboard could teach them. The passive founder may code for six more months and still not know why nobody signs up.

### Why the first ten users matter: compounding

Graham points out that small numbers compound. A startup that grows 10% a week turns 100 users into more than 14,000 in a year.

<figure style="margin:0 0 1.8rem">
<svg viewBox="0 0 640 310" width="100%" role="img" aria-label="Line chart: 100 users growing 10 percent a week reach about 14,200 after 52 weeks, while 5 percent a week reaches about 1,260" style="display:block;border:2px solid #0E0E2C;border-radius:20px;background:#FFFFFF;font-family:'Space Grotesk',system-ui,sans-serif">
<line x1="60" y1="260" x2="600" y2="260" stroke="#0E0E2C" stroke-width="2"/>
<line x1="60" y1="40" x2="60" y2="260" stroke="#0E0E2C" stroke-width="2"/>
<line x1="60" y1="187" x2="600" y2="187" stroke="#3A3A58" stroke-width="1" stroke-dasharray="4 4" opacity=".4"/>
<line x1="60" y1="113" x2="600" y2="113" stroke="#3A3A58" stroke-width="1" stroke-dasharray="4 4" opacity=".4"/>
<line x1="60" y1="40" x2="600" y2="40" stroke="#3A3A58" stroke-width="1" stroke-dasharray="4 4" opacity=".4"/>
<text x="52" y="264" text-anchor="end" font-size="12" fill="#3A3A58">0</text>
<text x="52" y="191" text-anchor="end" font-size="12" fill="#3A3A58">5k</text>
<text x="52" y="117" text-anchor="end" font-size="12" fill="#3A3A58">10k</text>
<text x="52" y="44" text-anchor="end" font-size="12" fill="#3A3A58">15k</text>
<text x="60" y="282" text-anchor="middle" font-size="12" fill="#3A3A58">wk 0</text>
<text x="330" y="282" text-anchor="middle" font-size="12" fill="#3A3A58">wk 26</text>
<text x="600" y="282" text-anchor="middle" font-size="12" fill="#3A3A58">wk 52</text>
<path d="M60,259 L81,258 L102,258 L122,258 L143,258 L164,258 L185,257 L205,257 L226,257 L247,256 L268,256 L288,256 L309,255 L330,255 L351,254 L372,254 L392,253 L413,252 L434,252 L455,251 L475,250 L496,249 L517,247 L538,246 L558,245 L579,243 L600,241" fill="none" stroke="#2443E0" stroke-width="3"/>
<path d="M60,259 L81,258 L102,258 L122,257 L143,257 L164,256 L185,255 L205,254 L226,253 L247,252 L268,250 L288,248 L309,246 L330,243 L351,239 L372,234 L392,229 L413,223 L434,215 L455,205 L475,194 L496,180 L517,163 L538,142 L558,118 L579,88 L600,52" fill="none" stroke="#FF6B2C" stroke-width="3.5"/>
<text x="590" y="44" text-anchor="end" font-size="14" font-weight="700" fill="#B5400F">10%/week → 14,204</text>
<text x="590" y="232" text-anchor="end" font-size="14" font-weight="700" fill="#2443E0">5%/week → 1,264</text>
<text x="80" y="64" font-size="13" fill="#3A3A58">Starting from 100 users</text>
</svg>
<figcaption style="font-size:14px;color:#3A3A58;margin-top:8px">A mathematical projection of steady weekly growth, not a forecast. Holding 10% a week for a year is rare.</figcaption>
</figure>

| Time | Users at 10% weekly growth |
| --- | --- |
| Start | 100 |
| 4 weeks | 146 |
| 13 weeks (3 months) | 345 |
| 26 weeks (6 months) | 1,192 |
| 52 weeks (1 year) | 14,204 |

Few startups hold that rate for long. But the maths shows why you cannot ignore user number 7 or number 10: each one is the base the next week grows from.

## Fragile, and that's fine

Graham warns founders not to compare their week-old startup with an established company. Early startups are fragile, small and unimpressive, and that is normal.

In Airbnb's early days, the founders went door to door in New York, met hosts in person, and helped them improve their listings, including taking better photos. From today's view that looks tiny. At the time it was what kept the company alive.

Your first version may look plain. You may have five customers. You may be doing half the work by hand. None of that is proof of failure. Judge an early startup by where it is heading: retention, growth rate and how badly users want it. **Current size and future potential are different things.**

## Delight: give more than anyone expects

A small startup cannot compete with a large company on scale. It can beat it on attention.

| Large company | Small startup |
| --- | --- |
| Millions of customers | A handful you know by name |
| Standardised support | Personal support from the founder |
| Long approval chains | Decisions in minutes |
| Fixed roadmap | Fast experiments |
| Distance from customers | Direct line to every user |

Graham's example is Wufoo, whose founders sent hand-written thank-you notes to every new user. Treat being small as an advantage. If your SaaS has ten customers, get on a video call with each one, onboard them personally, and fix their bugs the same day. In return you get loyalty, word of mouth, honest feedback, referrals and a deep understanding of the market.

One caution: delighting customers does not mean building every feature they ask for. Prioritise the core problem of your target market.

## Experience: perfect the experience, not the product

Product quality and user experience are not the same thing. The experience is everything around the software too.

<div style="border:2px solid #0E0E2C;border-radius:20px;background:#FFFFFF;padding:18px;margin:0 0 1.8rem">
<div style="text-align:center;font-family:'Space Grotesk',system-ui,sans-serif;font-weight:700;font-size:18px;background:#0E0E2C;color:#F7F6FF;border-radius:12px;padding:10px;margin-bottom:12px">Overall customer experience</div>
<div style="display:flex;flex-wrap:wrap;gap:8px">
<div style="flex:1 1 130px;text-align:center;background:#E6EBFF;border:2px solid #0E0E2C;border-radius:10px;padding:10px">Product</div>
<div style="flex:1 1 130px;text-align:center;background:#FFE6DA;border:2px solid #0E0E2C;border-radius:10px;padding:10px">Onboarding</div>
<div style="flex:1 1 130px;text-align:center;background:#DFF5E8;border:2px solid #0E0E2C;border-radius:10px;padding:10px">Support</div>
<div style="flex:1 1 130px;text-align:center;background:#EFE6FF;border:2px solid #0E0E2C;border-radius:10px;padding:10px">Response speed</div>
<div style="flex:1 1 130px;text-align:center;background:#FFE6DA;border:2px solid #0E0E2C;border-radius:10px;padding:10px">Problem solving</div>
<div style="flex:1 1 130px;text-align:center;background:#E6EBFF;border:2px solid #0E0E2C;border-radius:10px;padding:10px">Reliability and trust</div>
</div>
</div>

A product with a rough UI can still get a customer excellent results because the founder is helping. A product with a beautiful UI and a highly scalable backend can still fail if the customer cannot finish the one job they came for. The second has better engineering and less business value.

### Engineering you can postpone

As an engineer, the biggest trap is building for scale you do not have yet. Before you have customers, most of this can wait:

| Work | When it earns its place |
| --- | --- |
| Microservices | When a real technical bottleneck appears |
| Kubernetes | When deployment complexity justifies it |
| Multi-region infrastructure | When reliability or latency demands it |
| Advanced analytics | When you have enough data to decide with |
| Complex automation | When the workflow is proven |
| Design system | When UI complexity grows |

Security, data privacy, backups and basic reliability are the exception: get them right from day one. Avoiding premature optimisation does not mean doing bad engineering. A simple, well-run setup, like the [zero-downtime Docker deploys](/blog/zero-downtime-deployment-docker-github-actions/) I use on client projects, covers most early-stage needs.

## Fire: dominate one small market first

You do not need a product for everyone on day one. Graham's image is starting a fire: contain it first so it gets hot, then let it spread. Facebook stayed limited to Harvard until it had saturated campus, then moved to other universities.

Say you are building a business automation SaaS. A narrow-first path could look like this:

| Stage | Target market |
| --- | --- |
| 1 | Small software agencies in one city |
| 2 | Software agencies across one region |
| 3 | Software agencies internationally |
| 4 | Freelancers and digital agencies |
| 5 | Other service businesses |

This is one possible path, and real demand should reshape it. The benefit is focus: your marketing message, features and sales effort all aim at one group until it is won.

## Meraki, consulting and the manual MVP

### Do the work yourself to learn it

Graham's hardware example is Meraki, whose founders assembled their first routers themselves. The software version: if you want to build an AI workflow automation platform, do not start with a giant no-code builder. Automate the workflows of a few businesses by hand first. You will learn which integrations matter, where automations break, what interface customers want, which steps are common to everyone, and where a human approval is required. You cannot get that from documentation. It is how most of my own [automation projects](/services/python-automation-web-scraping/) start: one client's process, done properly, before anything is generalised.

### Build around your first customer, carefully

For B2B startups, Graham suggests picking one ideal customer, learning their business deeply and building for them, then checking whether the solution fits others. The risk is drifting into consulting.

| | Consulting | Product / SaaS |
| --- | --- | --- |
| Revenue | Per hour or project | Per subscription |
| Solution | Customer-specific | Reusable |
| Growth | Hire more people | Software scales |
| Customisation | High | Controlled |
| Founder's time | Every project | Falls over time |

A service business is not a bad business. But if you want a scalable startup, keep asking which problems all your customers share.

### First prove the workflow, then automate it

Say you want an AI tool that turns messy client messages into requirements, tasks and acceptance criteria. Compare two routes:

<div style="display:flex;flex-wrap:wrap;gap:16px;margin:0 0 1.8rem">
<div style="flex:1 1 260px;border:2px solid #0E0E2C;border-radius:20px;box-shadow:6px 6px 0 #0E0E2C;background:#FFFFFF;padding:18px">
<div style="font-family:'Space Grotesk',system-ui,sans-serif;font-weight:700;font-size:17px;color:#B5400F;margin-bottom:10px">✗ Traditional engineering route</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#FFE6DA">Design the database</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#FFE6DA">Build the AI pipeline</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#FFE6DA">Build dashboard and integrations</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#FFE6DA">Launch</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#FFE6DA">Discover whether anyone needs it</div>
</div>
<div style="flex:1 1 260px;border:2px solid #0E0E2C;border-radius:20px;box-shadow:6px 6px 0 #0E0E2C;background:#FFFFFF;padding:18px">
<div style="font-family:'Space Grotesk',system-ui,sans-serif;font-weight:700;font-size:17px;color:#0F6B37;margin-bottom:10px">✓ Don't-scale route</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#DFF5E8">Find 3 software agencies</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#DFF5E8">Process their requirements by hand</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#DFF5E8">Spot the repeated problems</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#DFF5E8">Confirm they will pay</div>
<div style="text-align:center;font-weight:700">↓</div>
<div style="border:2px solid #0E0E2C;border-radius:10px;padding:7px 12px;background:#DFF5E8">Automate the repeated steps</div>
</div>
</div>

The second route tests the riskiest assumptions before any serious code exists. Startup people have names for these stages (my addition, not Graham's terms):

| MVP type | How it works |
| --- | --- |
| Concierge MVP | The founder does the customer's job personally |
| Wizard of Oz MVP | A software interface in front, some manual work behind it |
| Functional MVP | The software does the core job itself |
| Scalable product | A system that works for many customers |

If you process customer data by hand, be open about it: get permission, respect privacy and say where a human reviews the output.

## Big launches and the two halves of a startup idea

### A launch is not traction

Many founders believe a Product Hunt launch, a paid campaign or a big partnership will make the startup. Graham is sceptical. A launch buys attention, not lasting demand.

<figure style="margin:0 0 1.8rem">
<svg viewBox="0 0 640 290" width="100%" role="img" aria-label="Concept chart: a launch-driven product spikes then collapses to near zero, while a value-driven product starts low and grows steadily" style="display:block;border:2px solid #0E0E2C;border-radius:20px;background:#FFFFFF;font-family:'Space Grotesk',system-ui,sans-serif">
<line x1="40" y1="230" x2="600" y2="230" stroke="#0E0E2C" stroke-width="2"/>
<line x1="40" y1="30" x2="40" y2="230" stroke="#0E0E2C" stroke-width="2"/>
<path d="M40,225 L63,192 L87,103 L110,40 L133,103 L157,184 L180,217 L203,222 L227,222 L250,222 L273,222 L297,222 L320,222 L343,222 L367,222 L390,222 L413,222 L437,222 L460,222 L483,222 L507,222 L530,222 L553,222 L577,222 L600,222" fill="none" stroke="#FF6B2C" stroke-width="3.5"/>
<path d="M40,224 L63,223 L87,222 L110,221 L133,220 L157,219 L180,217 L203,215 L227,213 L250,210 L273,207 L297,203 L320,200 L343,195 L367,190 L390,184 L413,177 L437,169 L460,159 L483,149 L507,137 L530,123 L553,107 L577,88 L600,67" fill="none" stroke="#1A9E55" stroke-width="3.5"/>
<text x="122" y="32" font-size="14" font-weight="700" fill="#B5400F">Launch spike: attention without retention</text>
<text x="590" y="56" text-anchor="end" font-size="14" font-weight="700" fill="#147A46">Steady, value-driven growth</text>
<text x="320" y="256" text-anchor="middle" font-size="12" fill="#3A3A58">time →</text>
<text x="30" y="130" text-anchor="middle" font-size="12" fill="#3A3A58" transform="rotate(-90 30 130)">active users</text>
</svg>
<figcaption style="font-size:14px;color:#3A3A58;margin-top:8px">A concept sketch, not any company's real data.</figcaption>
</figure>

One founder gets 1,000 signups from a launch, and a month later five people are active. Another gets 20 customers by hand, and 18 use the product every week and recommend it. The second founder has a much better early signal of product-market fit, though it still needs more validation. Track active users, retention, revenue and customer outcomes, not vanity numbers.

### Your idea is a vector

Graham ends with a reframe: a startup idea has two parts, not one.

<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 1.8rem">
<div style="flex:1 1 200px;border:2px solid #0E0E2C;border-radius:14px;box-shadow:4px 4px 0 #0E0E2C;background:#E6EBFF;padding:14px"><strong>What will you build?</strong><div style="font-size:14px;color:#3A3A58">Product, technology, solution</div></div>
<div style="flex:0 0 auto;font-size:28px;font-weight:700">+</div>
<div style="flex:1 1 200px;border:2px solid #0E0E2C;border-radius:14px;box-shadow:4px 4px 0 #0E0E2C;background:#FFE6DA;padding:14px"><strong>How will you get it started?</strong><div style="font-size:14px;color:#3A3A58">Sales, distribution, first customers</div></div>
<div style="flex:0 0 auto;font-size:28px;font-weight:700">=</div>
<div style="flex:1 1 200px;border:2px solid #0E0E2C;border-radius:14px;box-shadow:4px 4px 0 #0E0E2C;background:#0E0E2C;color:#F7F6FF;padding:14px"><strong style="color:#F7F6FF">A complete startup strategy</strong></div>
</div>

However good the product idea, if you cannot say how you will get your first ten customers, the strategy is unfinished. Technical founders have to learn sales, negotiation, distribution and customer psychology as well as code.

## When to automate: effectiveness before efficiency

The deepest lesson in the essay is learning speed. Every customer conversation should teach you at least one thing: why they bought, why they did not, where they got stuck, why they stopped. Manual work makes that loop fast.

Engineers love efficiency. Early on, effectiveness matters more.

| Efficiency | Effectiveness |
| --- | --- |
| Doing the task fast | Doing the right task |
| Cutting server costs | Solving the customer's problem |
| Optimising code | Validating demand |
| More automation | Revenue |
| Shipping more features | Shipping valuable features |

Doing the wrong thing efficiently is still doing the wrong thing.

### A simple automation payback check

Doing things manually is not the goal forever. Use this back-of-the-envelope check (my own tool) to decide when a manual task should become code:

| Input | Example |
| --- | --- |
| Customers | 20 |
| Minutes per task | 30 |
| Tasks per customer per week | 5 |
| Manual workload | 20 × 5 × 30 min = **50 hours/week** |
| Time saved by automation | 80% = **40 hours/week** |
| Remaining after automation | **10 hours/week** |
| Development time | 80 hours |
| Payback | 80 ÷ 40 = **2 weeks** |

This leaves out maintenance, bugs, risk and infrastructure, so pad it. Automate when the task repeats often, the workflow has stopped changing, the cost is significant, and automating will not hurt the customer experience.

## Apply it: your 30-day execution plan

Here is how the essay maps onto real product ideas. None of these are validated; each needs customer discovery.

| Startup idea | The unscalable first step |
| --- | --- |
| AI business automation | Automate the first five businesses' workflows yourself |
| Restaurant SaaS | Install it in restaurants in person and upload their menus |
| Client requirements AI | Turn client messages into structured tasks by hand |
| Server management SaaS | Monitor the first few servers yourself |
| Security platform | Run authorised security assessments personally |
| Farm management software | Track one farm's feed, weight and costs yourself |

### Case study: a restaurant SaaS, step by step

Suppose you built a direct-ordering and delivery system for one restaurant and want to sell it to others.

| Stage | What you do | What you learn |
| --- | --- | --- |
| 1 | Run it in one restaurant | The real workflow |
| 2 | Talk to five restaurant owners | Market pain points |
| 3 | Upload their menus yourself | Onboarding problems |
| 4 | Set up their ordering | Integration needs |
| 5 | Give direct support | Product limits |
| 6 | Sell a subscription | Willingness to pay |
| 7 | Automate menu upload and onboarding | What scales |
| 8 | Expand to another city | Repeatable distribution |

### The 30-day plan

Tick each box as you go.

| Week | Focus | Tasks |
| --- | --- | --- |
| 1 | Customer discovery | ☐ Choose one customer segment<br>☐ List 20 potential customers<br>☐ Talk to at least 10 of them<br>☐ Name one common problem |
| 2 | Manual MVP | ☐ Solve it by hand for 3 customers<br>☐ Onboard each one yourself<br>☐ Record time, cost and outcome<br>☐ Mark the steps that repeat |
| 3 | Validate demand | ☐ Check they keep using it<br>☐ Offer a paid pilot or subscription<br>☐ Fix the top three limitations<br>☐ Ask happy customers for referrals |
| 4 | Build and improve | ☐ Start automating the proven workflow<br>☐ Try to add 5 more customers<br>☐ Measure retention and revenue<br>☐ Decide: continue, pivot or stop |

### Weekly founder scorecard

Review this every Friday. The targets are examples; adjust them to your market. It measures activity, not your odds of success.

| Activity | Weekly target | Actual |
| --- | --- | --- |
| Potential customers contacted | 20 | |
| Customer conversations | 10 | |
| Product demos | 5 | |
| New paying customers | 3 | |
| Feedback sessions | 5 | |
| Validated improvements shipped | 3 | |

## Both essays together, and what to do next

| | How to Get Startup Ideas | Do Things That Don't Scale |
| --- | --- | --- |
| Core question | What should I build? | How do I get it started? |
| Focus | Problem discovery | Execution |
| Customer | People with a deep need | First users, recruited by hand |
| Market | Small but deep | Win one niche first |
| Biggest mistake | Solving a made-up problem | Waiting for customers to arrive |

<div style="border:2px solid #0E0E2C;border-radius:20px;background:#FFFFFF;padding:16px;margin:0 0 1.8rem;font-size:15px">
<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#E6EBFF">Real experience</span>→
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#E6EBFF">Problem discovery</span>→
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#E6EBFF">Startup idea</span>→
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#FFE6DA">Manual acquisition</span>→
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#FFE6DA">Exceptional experience</span>→
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#FFE6DA">Feedback and iteration</span>→
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#DFF5E8">Product-market fit</span>→
<span style="border:2px solid #0E0E2C;border-radius:8px;padding:5px 9px;background:#0E0E2C;color:#F7F6FF">Automation and scale</span>
</div>
<div style="font-size:13px;color:#3A3A58;margin-top:10px">Blue: the ideas essay. Orange: this essay. Green and dark: where both lead.</div>
</div>

A founder is not just a good engineer. They are a problem solver, salesperson, researcher and product designer at once. So change the daily question from "how much code did I write today?" to:

- How many customers did I talk to?
- What did I learn about their problem?
- How much real value did the product create?
- Which assumption turned out to be wrong?
- What should I automate next?

Or, in one line: **do by hand what you have not yet learned to automate, automate what you have proven valuable, and scale what actually works.**

All of the core ideas here come from Paul Graham's [Do Things That Don't Scale](https://www.paulgraham.com/ds.html) (2013). It is short; read the original.

When the manual workflow is proven and you are ready to turn it into software, I build and launch SaaS products for founders. See my [SaaS development service](/services/saas-development/) or [book a call](/contact/).

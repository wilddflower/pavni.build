# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: founders and hiring leads at startups who are hiring one person to design, build and grow a product. They skim quickly and look for outcomes and shipped work.

Secondary: recruiters and design managers at larger companies screening for design or design engineering roles. The site is written for the startup reader but must not put this reader off.

Both arrive from an application, a referral or a social link, and decide in about a minute whether to reply.

## Product Purpose

Pavni Labade's personal portfolio. Pavni is a second-year Business + Computer Science student at UBC who designs and builds product surfaces and has go-to-market experience.

The site exists to get her replies and interviews, for a summer 2027 internship and for any good startup role (part-time or contract) that comes up sooner. Success is a hiring reader understanding what she did on a project, believing she shipped it herself, and getting in touch.

## Positioning

Growth + design: she designs and builds the surfaces that move growth numbers (onboarding, landing pages, activation flows, pricing pages) and measures whether they worked. Building it herself is the supporting proof, and the path toward design engineering longer term.

What a neighbouring portfolio could not copy: she ran her own paying product as a chess coach (BrainyChamps), so the design, the code and the revenue are all hers.

Open decision: the home page hero currently reads "is a design engineer who likes to build products end to end". It predates this positioning and has not been reworded. The wording is hers to write.

## Operating Context

- The live site is https://www.pavnilabade.com: the redesign, with its pages at the repository root next to `assets/`. Vercel deploys on every push to `main`. Nothing is pushed without her yes. `HANDOFF.md` describes its files and build scripts.
- The home and About pages are generated from `_build/home_template.html` and `_build/about_template.html` by `_build/build.py` (`--live` for publishing). The four case studies (brainychamps, brainychamps-teacher, filo, mochi) are written by hand.
- The earlier design lives in the separate old-website repo, published at https://pavni-old-website.vercel.app/ (the home page's "old website" tile opens it).

## Capabilities and Constraints

- Static HTML, CSS and JavaScript. No framework, no build dependencies beyond the two Python scripts. Do not add dependencies.
- Pages in the redesign: home (work tiles, an interactive pixel mountain scene, a meadow visitors can plant flowers in), about, and one case study page per project.
- A shared flower garden (`api/garden.js`) is written but untested and needs storage she has not set up. Until then flowers save only in the visitor's own browser.
- Nothing is committed or pushed without her explicit yes. No AI attribution lines in commits.
- Any written copy must be shown to her and approved before it goes on the live site. Drafts are fine in local previews but must be flagged as drafts.

## Brand Commitments

- Name: Pavni Labade. Voice: warm, first person, hers. Draft copy is offered for her to rewrite, never published as final.
- Understated and clean; personality is welcome, decoration for its own sake is not. Her words for it: "minimalistic cute professional".
- Pixel art is part of the identity (the mountain scene, the nav flower, the meadow, pixel icons, pixel cursor).
- The placement of "pavni labade" in the home hero is approved and must not move.
- Explicitly rejected: night mode and time-of-day effects, coloured social icons, hidden animals that pop out of the scene, a "find five things" game, pixels that shake when clicked, the pixel Pavni character drawn for her, dense text-heavy case studies with visible fill-in placeholders.
- Reference portfolios she admires for how they are put together (never to be copied): rachelchen.tech, baothiento.com, terishim.com, franceszhao.ca.

## Evidence on Hand

- BrainyChamps (chess learning platform): 25 paying users and $10K revenue in under 5 months. Use exactly these numbers. Six screenshots in `assets/works/brainychamps-*.webp` show the **old** design; she has since redesigned the app and new screenshots have not been supplied. Student names stay blurred.
- Filo (AI outreach agent): four screenshots in `assets/works/filo-*.webp`, code at github.com/wilddflower/filo. No usage or outcome data. Filo never mentions Clover Labs.
- Mochi (Windows focus app with a pixel bunny): one image `assets/works/mochi-line.webp`, code at github.com/wilddflower/mochi. No outcome data.
- Roles: GTM & Operations Intern at Withe (current), Growth & Marketing Intern at Althra (2026). Logos only; no written case study content exists for either.
- Community: EMGirls, Cansbridge, youth council. One event photo.
- The original write-ups are in the live `index.html`, in the `papers` object.
- Absent, and not to be fabricated: metrics beyond the two BrainyChamps numbers, user quotes, A/B tests or experiments, what she considered and rejected for each design decision, timelines, team and tools. These are tracked as `[ADD: ...]` notes in `cases.json`.

## Product Principles

1. Show the work before describing it. Pictures lead; words are a heading and a line.
2. Every case study ties a design decision to a result, and says plainly when there is no data.
3. Never invent a fact, number or quote. A gap is hidden or marked, never filled in.
4. Prove she builds: name the stack, link the code, show the shipped thing.
5. Quiet over clever. If an interaction or ornament does not help the reader understand her, it goes.

# Creative AI redesign: handoff for Claude Code

This folder holds the design prototype for the full Creative AI rebuild and every decision behind it. Nothing here touches the live site, its pages, `data/` or `scripts/`.

- `prototype/index.html`: one self-contained clickable prototype of all 11 pages (hash routes, Arabic first with RTL, English toggle). Open it in a browser. The tool data inside it is **sample data**, not the catalog.
- `docs/COMPONENTS_DOC_AR.md`: the full decision document (Arabic), exported from the planning Doc on 2026-12-28. It has every round of options, preview links and evaluations.
- This file: the summary you need to keep building.

The owner was not happy with the prototype as it stands and wants to keep developing it here with Claude Code. Treat it as a starting point and a map of decisions, not as finished design.

## 1. Goal and constraints (stated by the owner)

- Guide + radar: a directory of AI tools and a radar of every price and status change.
- Arabic and English, Arabic first.
- Free stack only, no login, Cloudflare Pages.
- Smart (automated) review plus human review for every tool.
- Open source, so every third-party component's licence must allow redistribution.
- Multi-page site, built from strong library components that fit together and don't hurt UX.

## 2. Identity

Inspired by https://whalemix.vercel.app/firm (adapt, never copy).

| Token | Value | Use |
| --- | --- | --- |
| `--blue` | `#1D3ED7` | the one accent colour, glows, primary buttons |
| `--blue2` | `#3A5BFF` | hover of the accent |
| `--navy` | `#060C26` | dark sections, hero, footer |
| `--navy2` | `#0D1640` | raised dark surfaces |
| `--paper` | `#F2EFE8` | light sections |
| `--ink` | `#0B1020` | text on paper |
| motif | code cube | replaces whalemix's sphere |

Fonts, pairing C:

| Role | Font | Status |
| --- | --- | --- |
| Logo only | Racing Sans One | Google Fonts |
| Arabic headings | DG Rafah (as SVG outlines) | **licence not verified**, not on Google Fonts. Prototype uses Alexandria 800 instead |
| Latin headings | Unbounded | Google Fonts |
| Body | Alexandria + Unbounded | Google Fonts |
| Code | JetBrains Mono | Google Fonts |

## 3. Site map

| # | Page | Route | Motion level |
| --- | --- | --- | --- |
| P1 | Home | `/` | high (the only page with the G3 WebGL hero) |
| P2 | All tools | `/tools` | calm |
| P3 | Tool page | `/tools/[slug]` | calm |
| P4 | Category | `/c/[category]` | calm to medium |
| P5 | Radar | `/radar` | medium |
| P6 | Compare | `/compare?a=&b=` | very calm |
| P7 | Search | `/search` + Ctrl/⌘K everywhere | light |
| P8 | Method | `/method` | medium (scroll story) |
| P9 | Submit a tool | `/submit` | calm, no login |
| P10 | About | `/about` | medium (B5 dither header) |
| P11 | 404 | | light |

Assumption: Arabic on `/`, English on `/en/...`. Not confirmed by the owner.

## 4. Rulebook (12 rules)

1. One motion library: Motion (framer-motion) with `LazyMotion` + CSS. GSAP only if the Method page needs scroll pinning, never both on one page.
2. Motion tokens: 150 / 250 / 400 / 700 ms, one entrance easing `cubic-bezier(.2,.7,.2,1)`, stagger 40 to 60 ms, no bounce or strong spring.
3. At most one WebGL canvas per page, lazy-loaded, paused offscreen, with a static fallback.
4. One animated headline per page.
5. Arabic text effects by word or line, never by letter (splitting letters breaks Arabic joining).
6. RTL: logical properties (`margin-inline`, `inset-inline`), marquee and slide directions flip, numbers `tabular-nums`.
7. `prefers-reduced-motion`: every motion becomes a fade or nothing.
8. Content never waits for motion: text is visible without JavaScript, CLS = 0.
9. Budget: motion JS under 60 KB gzip on Home, under 40 KB elsewhere.
10. Colour in motion: glow and spotlight in `#1D3ED7` only, 20% opacity or less. No rainbow gradients.
11. One pattern per interaction type: one card hover, one panel opening across the site.
12. Licences: keep the React Bits notice, never copy Aceternity code (repo is public), record every 21st.dev component's licence in `THIRD_PARTY.md`.

## 5. Final component picks

All picks are the owner's. "Rebuilt" means the prototype has a hand-written lookalike, not the original code.

| Slot | Code | Source | Page | Licence | Adapt note |
| --- | --- | --- | --- | --- | --- |
| Navbar | NV2 Liquid Glass Navbar | https://21st.dev/@gughigug/components/liquid-glass-navbar | all | MIT | CSS mode only (no WebGL), has no mobile menu |
| Hero beam | G3 Light Rays | https://21st.dev/@clevision/components/light-rays-background | P1 | MIT | `#1D3ED7`, reduced-motion |
| Hero structure | Raycast Agents reference | https://raycast.com/agents | P1 | reference only | glass nav, top beam, big headline, 2 buttons, app window |
| Hero headline | T1 Blur Text | https://reactbits.dev/text-animations/blur-text | P1 | MIT + Commons Clause | word level for Arabic |
| Section headings | T2 Text Reveal | https://21st.dev/@ddoemonn/components/text-reveal | P1, P4, P8 | per author, unverified | word by word |
| Hero button | M3 Magnet | https://reactbits.dev/animations/magnet | P1 | MIT + Commons Clause | main CTA only |
| Inside app window | H12 Terminal | https://magicui.design/docs/components/terminal | P1 | MIT | AR/EN tool-search commands |
| Second section | H10 Hero Parallax | https://ui.aceternity.com/components/hero-parallax | P1 | Aceternity: reference only | rebuild from scratch |
| Name strip | M2 Blurred Marquee | https://21st.dev/@grootstudio/components/blurred-marquee | P1 | per author, unverified | direction flips in Arabic, tool names as text |
| Success moment | M4 Click Spark | https://reactbits.dev/animations/click-spark | P9, copy link | MIT + Commons Clause | one success moment only, recommended off by default |
| Numbers | N1 Number Ticker | https://21st.dev/@danielpetho/components/basic-number-ticker | P1, P5 | per author, unverified | real numbers from data, Western digits |
| Radar header | B4 Dotted Veil | https://21st.dev/@serafimcloud/components/dotted-veil | P5 | per author, unverified | never on a page with another background |
| About header | B5 Shader Dithering | https://21st.dev/@framecn/components/shader-dithering | P10 | per author, unverified | moved off Home; easy to drop |
| Category grid | C4 Bento Grid | https://magicui.design/docs/components/bento-grid | P1 | MIT | |
| Tool card | C3 Spotlight Card | https://21st.dev/@jahed/components/spotlight-card | P2, P4, P7 | per author, unverified | glow in `#1D3ED7` only |
| Featured card | C5 Tilted Card | https://reactbits.dev/components/tilted-card | P1, P4 | MIT + Commons Clause | max 3 per page, mouse only |
| Scroll | S5 Scroll Gradient Reveal | https://21st.dev/@cycloto/components/scroll-gradient-reveal | P1 | per author, unverified | one section per page |
| Scroll | S7 Scroll Reveal Content | https://21st.dev/@abui/components/scroll-reveal-content-a | P8, P10 | per author, unverified | |
| Page change | X1 View Transitions | https://developer.chrome.com/docs/web-platform/view-transitions | all | browser feature | |
| In-page change | X2 AnimatePresence | https://motion.dev/docs/react-animate-presence | dialogs, results | MIT | |
| Filter tabs | F10 Expandable Tabs | https://skiper-ui.com/v1/skiper96 | P2, P4 | Skiper: free with attribution | credit in `THIRD_PARTY.md` |
| Price/language chips | F14 Chip Group | https://21st.dev/@kuratlielia/components/chip-group | P2, P4 | per author, unverified | RTL |
| Search | K5 Command Palette | https://21st.dev/@vovalopuh13/components/command-palette | all (Ctrl/⌘K), P7 | per author, unverified | Arabic search |
| Loader | L6 Multi Step Loader | https://ui.aceternity.com/components/multi-step-loader | P9 | Aceternity: reference only | rebuild from scratch |
| Skeleton | L11 Skeleton Loader | https://21st.dev/@animbits/components/loaders-skeleton | P2, P3, P7 | per author, unverified | short, about 350 ms |
| No results | E10 Interactive Empty State | https://21st.dev/@remcostoeten/components/interactive-empty-state | P2, P7 | per author, unverified | Arabic copy + suggestions |
| 404 | E5 404 Glitch | https://21st.dev/@my/components/not-found-glitch | P11 | per author, unverified | with search |
| Tool page | D3 Raycast Store layout | https://www.raycast.com/0xdhrv/shopify-shop | P3 | layout reference only | build from scratch |
| Link preview | P2 Hover Link Preview | https://21st.dev/@preetsuthar17/components/hover-link-preview | P5, P8 | MIT | we supply the OG image |
| Hover card | P3 Hover Card | https://21st.dev/@shadcn/components/hover-card | P3, P6 | MIT (shadcn) | name, price, status |
| Review flow | W1 Animated Beam | https://magicui.design/docs/components/animated-beam | P8 | MIT | review stages |
| Compare | CM3 Comparison Table | https://21st.dev/@aadixc0de/components/comparison-table | P6 | per author, unverified | |
| Radar timeline | R1 Changelog Timeline | https://21st.dev/@dhxwhy/components/changelog-timeline | P5, P1 excerpt | per author, unverified | date per change |
| Footer | FT4 Giant Wordmark Footer | https://21st.dev/@deliverwebsite/components/giant-wordmark-footer-newsletter | all | per author, unverified | wordmark in Racing Sans One |
| Submit form | FM2 Wizard Steps | https://21st.dev/@ddoemonn/components/wizard-steps | P9 | MIT | 2 steps + Cloudflare Turnstile; no RTL support, flip slide direction |
| Language | LS3 Language Selector Dropdown | https://21st.dev/@samsiavoshian2009/components/language-selector-dropdown | all | **no licence stated** | confirm with author or keep a rebuild; no flags |
| Mobile menu | MM3 Animated Hamburger | https://21st.dev/@wensity/components/animated-hamburger-menu | all | MIT | icon only, build the panel with shadcn Sheet |
| Compare tray | CT3 ikas Action Bar | https://21st.dev/@ikascom/components/action-bar | P2, P3, P4 | MIT | adapt to a compare tray, max 3; labels always visible on touch |
| Toasts | Sonner | https://sonner.emilkowalski.ski | all | MIT | already a CT3 dependency |

## 6. What the prototype is and isn't

- Vanilla HTML/CSS/JS in one file, so it opens without a build. The real site is expected to use the components above (React + Motion), so treat the prototype's code as throwaway.
- Every piece is a hand-written lookalike. No third-party code is in it.
- Tested only by a JavaScript syntax check and by rendering every view in Node in both languages. **Never checked in a real browser**: layout, motion, WebGL and RTL are not visually verified.
- Hash routes: `#home`, `#tools`, `#tool-<id>`, `#c-<category>`, `#radar`, `#compare`, `#search`, `#method`, `#submit`, `#about`, anything else shows the 404 view.
- The "Show component codes" button labels each piece with its code from the table above.

## 7. Open items

- The owner said they don't like the prototype yet. Ask what to change before building on it.
- Verify the licences marked "per author, unverified", and LS3's missing licence, before shipping any of that code. Record each in `THIRD_PARTY.md`.
- DG Rafah licence. If it can't be confirmed, keep Alexandria for Arabic headings.
- B5 placement on About is my call, not the owner's. It can be dropped.
- No light/dark toggle in v1 (my recommendation, not decided).
- Arabic on `/` and English on `/en/` is an assumption.
- Sample tool data must be replaced with the real catalog in `data/`.

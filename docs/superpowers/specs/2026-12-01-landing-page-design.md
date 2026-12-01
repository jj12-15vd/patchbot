# PatchBot landing page and hosted viewer: design

## Intent

Promote PatchBot to potential users and get them from "what is this?" to a first scan. PatchBot stays a locally installed CLI. The only frontends are a new landing page and the existing report viewer (`web/`). Both deploy to Vercel as static sites.

Audience (from `PROJECT_OVERVIEW.md`): computer science students, individual developers and small teams who use npm.

## Goals

- A landing page that explains what PatchBot does, why its findings are easier to act on than a severity list, and that source code never leaves the user's machine.
- Engaging and visual: show the product rather than describe it, using real screenshots, a diagram of how it works, and terminal output.
- A clear section of key features and benefits.
- Three calls to action: **See a sample report** (the demo, no install), **Install** (the current steps) and **Contact**.
- Contact information on the page.
- The viewer, deployed publicly, can open a bundled sample report in one click.

## Non-goals

- Logins, accounts, uploads or a backend.
- Scanning in the browser or on a server.
- Simplifying the install (npm package or prebuilt binaries). That is the next follow-up, not part of this work.
- Changing the CLI.

## Anti-goals

- Claims the tool doesn't support. The page must keep the README's honesty: these are review priorities, not exploitability, and the scope is npm only, one project at a time.
- Anything that contradicts "the viewer uploads nothing".

## Approaches considered

1. **Landing page in `site/` plus the viewer in `web/`, as two Vercel projects from one repo.** (Chosen.) Each has its own Root Directory and deploys on its own, and the landing page has no build step.
2. Landing page inside `web/` (an extra route in the React app). Rejected: it ties marketing copy to the viewer's build, deploys and dependencies, and the page would load the viewer's JavaScript.
3. One Vercel project that builds both into a single output (`/` = site, `/app/` = viewer). Rejected: it needs a custom build script and a Vite `base` change for little gain.

## Design

### `site/`: landing page
- Plain `index.html` and `style.css`, with no framework, dependencies or build. Vercel serves the folder as-is.
- Sections:
  1. Hero: one-line value statement, a large screenshot of the viewer showing the sample report, and **See a sample report**, **Install** and **Contact**.
  2. The problem: severity alone doesn't say how a package got into the project or whether the project uses it. Show it side by side: a plain advisory line next to a PatchBot finding.
  3. How it works: an inline SVG diagram of the pipeline (your project → local scan → OSV lookup of names and versions only → prioritized report), with one line per step.
  4. Key features and benefits: a grid of 5 or 6 cards, each with an icon, the feature and the benefit. Covers dependency paths ("see how it got in"), production/development context, import evidence with file and line, explained priorities, report comparison (new, remaining, resolved), and local-only scanning. Features come from the README's feature table.
  5. See it in action: 2 or 3 screenshots of the viewer (findings list, finding detail with its dependency chain, compare view), plus a styled terminal block with real `patchbot scan` output from `make demo`.
  6. Privacy: the scan runs locally, OSV receives only package names and versions, and the viewer uploads nothing.
  7. Install and first scan: the current `make setup && make install` steps and `patchbot scan .`, with requirements (Go 1.25+, Node 24+) and copyable commands.
  8. Scope and limits: a short honest list.
  9. Contact: the channels (see open items), repeated in the footer with the GitHub link.
- Visual assets:
  - Screenshots are taken from the real viewer with `web/fixtures/demo.json`, saved as optimized images in `site/assets/` with alt text.
  - The diagram is inline SVG so it stays sharp and follows light and dark themes.
  - Video is optional: a short muted, looping screen recording (scan → open viewer → inspect a finding) can replace the hero screenshot later. It's not needed for launch, and the page works without it.
- Responsive, readable in light and dark (`prefers-color-scheme`), with semantic HTML and visible focus states.
- The viewer URL is one constant in the HTML (links), filled in after the viewer's first deploy.

### `web/`: sample report in the viewer
- Add a **Load sample report** button in the viewer. It loads `web/fixtures/demo.json` (bundled through Vite's JSON import) and passes it through the existing `parseReport` in `web/src/load.ts`, the same path as a user's file.
- If the page URL has `?sample`, the viewer loads the sample on open, so the landing page can link straight to it.
- Add a test: the sample loads through `parseReport` without errors, and `?sample` shows it.

### Vercel
- Project `patchbot-site`: Root Directory `site`, no build command, framework "Other".
- Project `patchbot-viewer`: Root Directory `web`, Vite preset (`npm run build`, output `dist`), Node 24.
- Both connect to the same GitHub repo. Deploys skip commits that don't touch their folder.

## Constraints and open items

- **Contact form (owner's choice):**
  - A plain HTML form (name, email, message) that posts to a hosted form service. Formspree is the default pick; any service that accepts a plain form POST works.
  - Endpoint: `https://formspree.io/f/xoedgaov` (Formspree, supplied by the owner). It is the form's `action` and the only setting. Submissions arrive in the owner's email, so no address is published on the page.
  - Required fields and `type="email"` validation in the browser. A hidden honeypot field catches spam, and the service's own spam filtering does the rest.
  - Without JavaScript, the form still posts and the service shows its thank-you page. With JavaScript, it submits in place and shows a success or error message.
  - A short note beside the form says submissions are handled by the named service, keeping the page's privacy claims honest.
  - The "Contact" button in the hero and the footer jumps to the form.
- **No purchase button.** PatchBot has nothing to sell yet, so the button would be a dead end. Add one if a paid tier appears.
- **The GitHub repo must be public** before launch. Otherwise the install steps and GitHub link fail for visitors. Owner decision.
- The domain or Vercel URLs are decided at deploy time.
- The page copy comes from `README.md` and `PROJECT_OVERVIEW.md`. Nothing new is promised.

## Left to the builder

The visual style, the exact copy wording and the section order within the bounds above.

# PatchBot venture story: 4–5 minute pitch

About 640 spoken words, roughly 4½ minutes at a calm pace. Speaker cues are in **[brackets]**. Numbers come from the Wadhwani Ignite venture journey; product claims come from the live site (patchbot-site.vercel.app).

---

## 1. Hook (0:00–0:30)

"Over 97% of commercial codebases are built on open-source components. *(Synopsys OSSRA 2024)*

So every week, a small team gets an alert like this. **[Show the plain advisory line from the site: `demo-parser 2.0.0 high`]**

It's 'high'. But which part of our app uses it? Does it reach production? Is it urgent? The alert doesn't say. So the team either loses an afternoon chasing it, or they learn to ignore alerts. Both choices are dangerous."

## 2. Problem (0:30–1:10)

"We're Jeremy, Aleck and Francis, fourth-year Computer Science students at STI College Ortigas-Cainta. We kept seeing the same pattern.

Small development teams don't have security staff. Enterprise tools like Snyk and Veracode are too expensive and too heavy for them. Free tools like Dependabot are noisy and give little context.

We interviewed five developers and users. All five said the problem matters, and four were unhappy with what they use today. They told us the same thing: **a severity score isn't a review plan.**"

## 3. Customer (1:10–1:35)

"Meet Alex, 28, a full-stack engineer at a small Metro Manila company. His functional job is to find out which alerts are real risks without losing engineering hours. His emotional job is to deploy without anxiety. Our primary customers are small dev teams like Alex's. Our secondary customers are freelance security consultants and pen-testers."

## 4. Solution and demo (1:35–2:40)

"PatchBot is a command-line tool that runs on your own machine. You type `patchbot scan .`, and for every known vulnerability in your npm project it shows you three things:

1. **How it got in.** It shows the full dependency path from your project to the vulnerable package, and whether that path reaches production or only development tooling.
2. **Whether your code uses it.** It shows import evidence, with the file name and line number.
3. **Why it sits where it does in the queue.** Each priority comes with its rule and its reasons, and nothing is hidden in a black box.

**[Show the 'same finding in PatchBot' card, then the viewer screenshot / live `?sample`]**

Privacy was not an afterthought. Your source code never leaves your laptop. OSV receives only package names and exact versions. And we're honest about limits: an incomplete scan is never reported as clean."

## 5. Validation: we listened (2:40–3:15)

"We put the prototype in front of 10 users. Six liked or loved it. They loved the file and line numbers, the dependency paths and the explained priorities.

Four were neutral or unhappy, and we acted on what they said. They disliked raw JSON in the terminal, so we built a browser report viewer with filters and scan-to-scan comparison. They wanted to know what to do next, so we documented the fix boundary for each finding. Anyone can try a sample report on our site today, with no sign-up."

## 6. Market and competition (3:15–3:40)

"This market is growing at 19.8% a year *(Grand View Research)*. Dependabot has distribution but generates noise. Snyk and SonarQube are powerful but complex. Veracode is built for enterprises. PatchBot is built for the small team: lightweight, zero sign-up, and it explains every ranking. We start in Metro Manila with local startups and dev agencies."

## 7. Business model (3:40–4:10)

"The CLI is free for individual developers, and that is how we acquire users. The Team plan costs ₱1,250 per team per month. Your own AI agent, using your own Claude or OpenAI key, patches findings in your CI, including major-version upgrades that Dependabot can't make. PatchBot rescans every fix and opens it as a pull request for your review. Enterprise adds Bedrock, Vertex and Azure endpoints, SSO and audit logs.

We start charging in month 4 and grow 10% a month to 160 paying teams by month 12. That's a ₱2.4M annual run rate, in a ₱26.5B global market."

## 8. Roadmap and ask (4:10–4:40)

"Our next 12 months:
- **Months 1–3:** an easier install, and 20 beta teams.
- **Months 4–6:** GitHub integration and the paid Team tier.
- **Months 7–9:** Python support and developer workshops in Manila.
- **Months 10–12:** register the business.

We're asking for ₱475,000 over the year, introductions to Manila dev agencies for our beta, and mentors in B2B sales and pricing."

## 9. Close (4:40–4:50)

"Security alerts shouldn't be a guessing game. PatchBot tells small teams which ones to look at first, and why. Thank you."

---

## Fix before you present

These inconsistencies are between the Wadhwani deck and what PatchBot actually does. A judge who opens the site will notice them.

1. **"Reachability", "Vulnerability Prover" and "filters false alerts".** The deck claims these. The product finds static import evidence, and the site says plainly that it does not decide exploitability. The script above uses the honest wording. Consider updating the Solution and UVP slides to match, for example: "Tells small teams which vulnerable dependencies to review first, and why, at an affordable price."
2. **Tech stack.** The deck says TypeScript, commander.js, chalk, ora and an LLM API. The real stack is a Go CLI with a Node.js helper (Arborist, ts-morph) and OSV. The Strengths slide already says Go correctly.
3. **SOM is smaller than Year 1 revenue.** SOM is ₱225,000, but Year 1 revenue is ₱2.4M. The Months 10–12 goal also says ₱1.5M. Pick one revenue figure and make SOM at least as large. The ₱15M global TAM also looks far too small for the whole dependency-scanning market. Check the Grand View figure; it is probably in USD and much larger.
4. **Macro trend "PatchBot adoption drives demand…".** This is circular. Replace it with a real trend, such as AI coding tools pulling in more dependencies, or SBOM and supply-chain rules.
5. **Mentors (Activity 11.4)** are still `{placeholders}`.
6. **Funding ask.** ₱475,000 is the sum of the Next Steps table (75k + 125k + 150k + 125k). Change it if you mean something else.
7. **Pricing in the financial brief.** The Wadhwani financial brief (Slides 19, 23, 24) still uses ₱2,499/month for teams and ₱999/month for solo consultants, with ₱1.5M Year 1 revenue. The site and this script use Solo free and Team ₱1,250/month (₱15,000 a year), which gives ₱2.4M a year at 160 teams. Redo the revenue table and SOM at ₱1,250, and drop the paid solo/pentester tier or show it as Solo (free).
8. **"Static AST reachability analysis" and "LLM API" costs in the brief.** PatchBot finds static import evidence, not reachability. Under bring-your-own-AI the customer pays the model provider, so LLM API spend should not be a PatchBot expense.

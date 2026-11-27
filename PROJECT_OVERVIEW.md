# PatchBot: Project Description and Advantages

## Project description

PatchBot is a local command-line prototype that identifies known vulnerabilities in an npm project's installed dependencies and explains how to prioritize their review. It is intended for computer science students, individual developers, and small development teams that need help understanding dependency security findings.

PatchBot combines vulnerability advisories from OSV with dependency paths, production/development context, and static JavaScript/TypeScript import evidence. Each finding explains what was found, how the package entered the project, where supported imports appear, and why the finding receives its review priority.

The prototype provides evidence for investigation. It does not automatically patch dependencies or establish whether a vulnerability can be exploited.

## Problem addressed

A vulnerability's severity alone does not explain its relationship to a particular project. Developers also need to understand:

- Whether they installed the package directly or another dependency introduced it.
- Whether the package has production paths, development paths, or both.
- Whether supported runtime imports appear in application source files.
- Why one finding appears before another in the review queue.
- Whether missing information limits the scan's conclusions.

PatchBot brings this evidence together in terminal and JSON reports. Its proposed user benefit is helping developers make informed review decisions; the size of that benefit still needs user evaluation.

## How the prototype works

1. **Validate the project.** Check for a supported npm project with an existing installation.
2. **Inspect installed dependencies.** Use npm Arborist to collect exact installed versions, dependency relationships, and production/development paths.
3. **Collect source evidence.** Use ts-morph to inspect supported static imports, re-exports, and literal unshadowed `require()` calls, including filenames and line numbers.
4. **Look up known vulnerabilities.** Query OSV for package versions and retrieve advisory details.
5. **Explain review priorities.** Apply explicit rules using advisory severity and project evidence, then produce a report with reasons and limitations.

Go handles the CLI, orchestration, OSV requests, prioritization, and reporting. A Node.js helper handles dependency and source analysis. See the [README](README.md) for setup and usage.

## Implemented advantages

### 1. Traceable findings

The report connects a vulnerable installed package to its dependency path and supported import locations. A direct dependency is declared by the project; a transitive dependency is introduced through another dependency.

This gives a developer a starting point for investigation, especially when the vulnerable package was not installed directly. Separate installations and versions remain distinct, and mixed production/development paths are preserved.

### 2. Explicit prioritization rules

Each finding includes rule identifiers, reasons, and limitations. Developers can inspect the [priority implementation](internal/risk/risk.go) to understand or modify the policy.

For example, given two findings with the same high advisory severity, a production dependency with a detected runtime import appears before a development-only dependency. Both retain high priority because development tooling can also create exposure.

These rules establish a review order, not a measured probability of exploitation. Unknown severity or dependency context is placed in a prominent manual-review group.

### 3. Local workflow without repository integration

PatchBot scans an existing local project without requiring a platform account, repository connection, or hosted dashboard. This allows developers to inspect installed dependencies while working locally, including before changes are pushed.

Source analysis stays on the developer's machine. OSV receives queried package names, the npm ecosystem identifier, and exact versions; application source code is not sent to OSV. Live advisory lookups require network access.

Local scanning is not exclusive to PatchBot. Its value here is the combination of local operation and an inspectable review policy.

### 4. Visible uncertainty and coverage

Reports distinguish complete, partial, and failed scans and include coverage counts, warnings, and stage errors. A failed lookup or unsupported source construct is not silently treated as a clean result.

Import evidence also has explicit limits: detecting an import does not prove that vulnerable code executes, and failing to detect an import does not prove safety. Affected-function reachability remains unknown in this prototype.

### 5. Inspectable foundation for learning and experimentation

The repository separates dependency analysis, vulnerability lookups, priority rules, and reporting. Students can follow how evidence becomes a decision and experiment with a small policy implementation.

This is an educational and customization benefit. It does not establish that PatchBot has better detection accuracy than established security products.

## Comparison with established tools

The following positioning reflects official documentation reviewed on October 26, 2026. Product capabilities depend on the edition, language, and integration.

| Tool | Existing capabilities | Where PatchBot offers a useful alternative |
| --- | --- | --- |
| GitHub Dependabot | Dependency alerts, automatic update pull requests, and prioritization using signals such as severity, dependency scope, and detected vulnerable function calls. [GitHub documentation](https://docs.github.com/en/code-security/how-tos/manage-security-alerts/manage-dependabot-alerts/view-dependabot-alerts) | Scan a local installed npm project without connecting a GitHub repository, and inspect the rules behind the review order. |
| Snyk | CLI scanning and risk prioritization, including supported reachability analysis that investigates paths to vulnerable code. [Snyk CLI documentation](https://docs.snyk.io/developer-tools/snyk-cli/commands/test), [reachability documentation](https://docs.snyk.io/manage-risk/prioritize-issues-for-fixing/reachability-analysis) | Use a focused workflow without a Snyk account and directly inspect or modify the prototype's priority policy. PatchBot does not provide comparable affected-function reachability analysis. |
| SonarQube | Dependency analysis through Advanced Security. For SonarQube Server, Advanced Security is a paid product starting at Enterprise edition. [Sonar documentation](https://docs.sonarsource.com/sonarqube-server/advanced-security) | Review npm dependencies through a standalone CLI without operating a SonarQube server or requiring that product tier. |
| Veracode | CLI scanning, dependency graphs, and vulnerable-method analysis for supported projects, with platform and integration workflows. [Veracode documentation](https://docs.veracode.com/r/Agent_Based_Scans) | Run a narrower dependency-review workflow without platform-account or agent-activation setup, while keeping application source analysis local. |

PatchBot's defensible positioning is its focused combination of local operation, traceable evidence, and inspectable prioritization for small npm projects. Dependency context and prioritization are not unique inventions of this project.

## Current boundaries

- Supports one npm project at a time, with `package.json`, a version 2 or 3 `package-lock.json`, and existing `node_modules`.
- Requires Node.js to run; building from source also requires Go. Initial setup still involves installing the helper's dependencies.
- Does not support npm workspaces, Yarn, pnpm, or other package ecosystems.
- Finds known vulnerabilities through OSV; it does not discover arbitrary flaws in application code.
- Collects supported static import evidence without tracing execution inside dependencies.
- Does not include automatic patching, AI explanations, a dashboard, scheduled monitoring, or a supplied CI integration.

The name “PatchBot” should not be presented as evidence of automatic remediation. The current prototype finds and prioritizes findings for review.

## How to demonstrate the advantage

For a project defense or evaluation, use this sequence:

1. **Define the audience:** students, individual developers, or small npm teams reviewing dependency vulnerabilities.
2. **Demonstrate traceability:** show a finding's installed version, dependency path, import evidence, priority reason, and limitations. The [demo guide](docs/demo.md) provides repeatable fictional cases.
3. **Evaluate the user benefit:** give testers the same review task with PatchBot and a comparison tool. Measure decision time and whether they correctly explain the evidence and limitations.

“Easier to understand,” “faster to prioritize,” “more accurate,” and “fewer false positives” remain hypotheses until supported by evaluation. An expert presentation separates implemented capabilities from benefits that have been measured.

## Suggested project pitch

> PatchBot helps individual developers and small npm teams understand which dependency vulnerabilities to investigate first. It combines installed dependency paths, static import locations, and explicit prioritization rules in a local CLI report, while making analysis limitations visible.

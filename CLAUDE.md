# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Run from the repository root. Go 1.25+ and Node.js 24+ are required.

```sh
make setup          # npm ci for analyzer/, go mod download
make test           # go test ./... and npm test --prefix analyzer
make build          # builds dist/patchbot and a copy of the analyzer with its own node_modules
make install        # build, then install into ~/.local (PREFIX=... to change)
make demo           # builds ./cmd/demo; exit 1 (findings) is treated as success
make web-setup      # npm ci for web/
make web-dev | web-build | web-test
make site-test      # static checks for the landing page in site/ (links, images, contact form)
```

Single tests:

```sh
go test -run TestName ./internal/cli                 # one Go test in one package
node --test analyzer/test/analysis.test.mjs          # one analyzer test file
cd web && npx vitest run src/logic.test.ts           # one web test file
```

`make build` is required before `./dist/patchbot` works, because the Go binary loads the analyzer from `dist/analyzer/`.

## Architecture

The scanner is a pipeline split across two runtimes. The Go CLI owns control flow and the final report. The Node helper owns everything that needs npm or TypeScript tooling.

1. `cmd/patchbot` → `internal/cli` parses arguments, maps results to exit codes, and calls a `ScanFunc`. Tests inject a fake scanner through that type.
2. `internal/scan` validates the target and runs the helper as a subprocess under the `--timeout` deadline and cancellation.
3. `internal/analyzer` finds the helper: first `analyzer/src/index.mjs` beside the executable (the distribution layout), then the source tree relative to the Go file. It enforces an output size limit and validates the JSON protocol before anything else reads it.
4. `analyzer/src` (Node) produces one JSON object with `schema_version: 1`. Arborist gives the installed dependency graph, and ts-morph gives import evidence from source files. Logs go to stderr only.
5. `internal/osv` queries OSV for each queryable package name and exact version, then fetches advisory details. Pagination and failures become stage status and warnings, not fatal errors.
6. `internal/risk` applies the review-priority rules (`prototype-v1` policy) and deterministic ordering, and writes the reasons and limitations for each finding.
7. `internal/report` writes text or JSON. Stdout carries only the report. Diagnostics go to stderr.

Shared types are in `internal/model`. The wire format is documented in `docs/json-contract.md`, and the Go field definitions are authoritative for it.

The `web/` report viewer is independent. It is a Vite and React app that reads saved JSON reports in the browser and shares no code with the Go module. Its sample reports in `web/fixtures/` are read only by its own tests. `cmd/demo` uses separate fictional packages (`analyzer/test/fixture.mjs`) and a mock OSV server (`internal/demo`). Keep the JSON contract and the viewer in step when either changes.

`site/` is the marketing landing page: plain HTML, CSS and one script, with no build step. It and `web/` deploy as two separate Vercel projects (Root Directory `site` and `web`). Links to the viewer carry `data-viewer` and must share one URL, and the viewer opens its labelled fictional sample at `?sample`. Design: `docs/superpowers/specs/2026-12-01-landing-page-design.md`.

## Invariants

- Exit codes: `0` complete with no active findings, `1` complete with findings, `2` invalid input, tool failure, cancellation, or incomplete coverage. Code `2` wins even when findings exist.
- `partial` and `failed` scan statuses must never be read as clean. An empty `findings` list means nothing without the status, stage, coverage, and warnings.
- A vulnerability missing from a newer scan whose lookup was incomplete is "cannot confirm resolved", not resolved. The comparison logic in `web/src/compare.ts` and the Go report must keep that distinction.
- The helper's import evidence is static. The tool must never execute the target project's code or lifecycle scripts, and it must not send source code to OSV.
- Node packages are separated by installation path, not by name and version. Two installations of the same package stay separate nodes.
- The `dist/analyzer` copy needs its own installed dependencies. Copying only the Go binary breaks the scan.
- The tests use local HTTP servers and fixtures, not live OSV data. Do not make tests depend on network access.

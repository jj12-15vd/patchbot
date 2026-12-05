# Sample reports

Fictional reports for demoing the viewer. Every package and advisory is made up, so label them as samples when you show them. They were derived from `web/fixtures/` (which only the tests read); regenerate them if the JSON contract changes.

| File | Viewer tab | What it shows |
|------|-----------|---------------|
| `1-before.json` | Report | Complete scan, 5 findings across all three priorities, with import evidence and a nested `demo-parser` install kept separate from the top-level one |
| `4-dynamic-imports.json` | Report | Partial scan: computed `require` and dynamic `import` warnings, so import state becomes "unknown" |
| `5-clean.json` | Report | Complete scan with no findings (the only state that reads as clean) |
| `1-before.json` → `2-after-upgrade.json` | Compare | `demo-parser` upgraded to 1.0.1: 1 resolved, 1 new (`DEMO-TYPES`), 4 remaining |
| `1-before.json` → `3-after-outage.json` | Compare | OSV returned 503s: no findings, but all 5 are "cannot confirm resolved", not resolved |

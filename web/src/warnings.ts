import type { Warning } from './types';

export interface WarningGroup { code: string; stage: string; messages: string[]; explanation?: string }

// What happened, what evidence is missing, what to do.
export const EXPLANATIONS: Record<string, string> = {
  INVALID_TARGET: 'The project could not be scanned. Check that the path has package.json, a v2/v3 package-lock.json and an installed node_modules.',
  ANALYZER_FAILED: 'The Node helper failed, so no dependency or import evidence was collected. Check Node.js 24+ and run make setup.',
  INTERRUPTED: 'The scan stopped before finishing (timeout or cancellation). Results are incomplete; rerun with a longer --timeout.',
  OSV_LOOKUP: 'Advisory lookup failed for these package versions, so their vulnerabilities are unknown. Check network access to api.osv.dev and rescan.',
  SOURCE_FAILED: 'Source analysis failed; findings remain but import evidence is unknown.',
  DEPENDENCY_EDGE: 'A declared dependency is missing or does not satisfy its range. Run npm install, then rescan.',
  DYNAMIC_IMPORT: 'A dynamic import() is outside static import coverage; packages loaded this way have no import evidence.',
  DYNAMIC_REQUIRE: 'A non-literal require() could not be resolved statically; packages loaded this way have no import evidence.',
  EXTRANEOUS_PACKAGES: 'Installed packages sit outside the declared dependency graph and were not queried for advisories. Run npm prune or a clean npm ci, then rescan.',
  IMPORT_ALIAS: 'A "#" package import alias is not resolved; packages reached through it have no import evidence.',
  LOCK_MISMATCH: 'The installation differs from package-lock.json; the scan reflects what is installed. Reinstall with npm ci to align them.',
  PARSE_ERROR: 'A source file could not be parsed, so its imports were not collected.',
  SHADOWED_REQUIRE: 'require is redefined in a file, so its calls were not treated as package imports.',
  SOURCE_SYMLINK: 'A symlinked source path was skipped to stay inside the project.',
  UNRESOLVED_IMPORT: 'An import could not be matched to an installed package; its evidence is unknown.',
  UNSUPPORTED_PACKAGE: 'A package identity or source (for example a link, git or file dependency) cannot be queried as a standard npm registry package, so its advisories are unknown.',
};

export function groupWarnings(items: Warning[] | null): WarningGroup[] {
  const groups = new Map<string, WarningGroup>();
  for (const w of items ?? []) {
    const key = `${w.stage}|${w.code}`;
    let g = groups.get(key);
    if (!g) groups.set(key, (g = { code: w.code, stage: w.stage, messages: [], explanation: EXPLANATIONS[w.code] }));
    g.messages.push(w.message);
  }
  return [...groups.values()];
}

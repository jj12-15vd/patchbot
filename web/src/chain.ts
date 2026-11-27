import type { Finding, Package, Report } from './types';

// dependency_path holds install locations; Package.id is the location.
export function packageIndex(report: Report): Map<string, Package> {
  return new Map((report.analysis.packages ?? []).map((p) => [p.id, p]));
}

export function readableChain(path: string[] | null, index: Map<string, Package>): string {
  return (path ?? [])
    .map((loc) => {
      if (loc === '.') return 'your project';
      const p = index.get(loc);
      return p ? `${p.name}@${p.version}` : loc;
    })
    .join(' → ');
}

export function fixedVersions(f: Finding): string[] {
  const out = new Set<string>();
  for (const a of f.advisory.affected ?? [])
    for (const r of a.ranges ?? [])
      for (const e of r.events ?? []) if (e.fixed) out.add(e.fixed);
  return [...out];
}

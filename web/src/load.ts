import type { Report } from './types';

const SCHEMA_VERSION = 1; // model.SchemaVersion

// The file is user-supplied: check the shape the UI relies on before trusting it.
export function parseReport(text: string): { report: Report } | { error: string } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { error: 'This file is not valid JSON. Create it with: patchbot scan --format json <path> > report.json' };
  }
  const r = data as Partial<Report> | null;
  if (!r || typeof r !== 'object') return { error: 'This file is not a PatchBot report.' };
  if (r.schema_version !== SCHEMA_VERSION) {
    return { error: `Unsupported report schema version ${String(r.schema_version)}; this viewer reads version ${SCHEMA_VERSION}.` };
  }
  const ok = typeof r.status === 'string' && typeof r.scanned_at === 'string' &&
    (r.findings === null || Array.isArray(r.findings)) &&
    !!r.analysis && typeof r.analysis === 'object' &&
    (r.analysis.packages === null || Array.isArray(r.analysis.packages)) &&
    (r.errors === null || r.errors === undefined || Array.isArray(r.errors));
  if (!ok) return { error: 'This file is missing required PatchBot report fields.' };
  return { report: r as Report };
}

export function safeUrl(url: string): string | undefined {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : undefined;
  } catch {
    return undefined;
  }
}

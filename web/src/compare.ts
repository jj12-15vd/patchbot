import type { Finding, Report } from './types';

export interface Comparison {
  added: Finding[];
  remaining: Finding[];
  resolved: Finding[];
  // In the older report only, but the newer scan's lookup was incomplete, so absence proves nothing.
  unconfirmed: Finding[];
  notes: string[];
}

const key = (f: Finding) => `${f.package.location}|${f.advisory.id}`;

export function compareReports(older: Report, newer: Report): Comparison {
  const newKeys = new Set((newer.findings ?? []).map(key));
  const oldKeys = new Set((older.findings ?? []).map(key));
  const lookupComplete = newer.analysis.stages?.vulnerabilities?.status === 'complete' &&
    newer.analysis.coverage?.failed_queries === 0;
  const gone = (older.findings ?? []).filter((f) => !newKeys.has(key(f)));

  const notes: string[] = [];
  if (older.target !== newer.target) notes.push(`The reports scanned different targets: "${older.target}" and "${newer.target}".`);
  if (Date.parse(older.scanned_at) > Date.parse(newer.scanned_at)) notes.push('The "older" report was scanned after the "newer" one; check the order.');
  if (!lookupComplete && gone.length) notes.push('The newer scan did not complete its vulnerability lookup, so missing findings cannot be confirmed as resolved.');

  return {
    added: (newer.findings ?? []).filter((f) => !oldKeys.has(key(f))),
    remaining: (newer.findings ?? []).filter((f) => oldKeys.has(key(f))),
    resolved: lookupComplete ? gone : [],
    unconfirmed: lookupComplete ? [] : gone,
    notes,
  };
}

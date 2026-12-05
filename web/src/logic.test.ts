import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { packageIndex, readableChain, fixedVersions } from './chain';
import { compareReports } from './compare';
import { parseReport, safeUrl } from './load';
import type { Report } from './types';
import { sampleReport, wantsSample } from './sample';
import { groupWarnings } from './warnings';
import { buildTree, type TreeNode } from './tree';

const fixture = (name: string) => readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8');
const load = (name: string): Report => {
  const r = parseReport(fixture(name));
  if (!('report' in r)) throw new Error(r.error);
  return r.report;
};

describe('parseReport', () => {
  it('accepts demo fixtures', () => {
    expect(load('demo').findings).toHaveLength(5);
  });
  it('rejects invalid JSON, wrong schema and missing fields', () => {
    expect(parseReport('{')).toHaveProperty('error');
    expect(parseReport('null')).toHaveProperty('error');
    expect(parseReport(JSON.stringify({ ...load('demo'), schema_version: 2 }))).toHaveProperty('error');
    expect(parseReport(JSON.stringify({ schema_version: 1 }))).toHaveProperty('error');
  });
  it('only allows http(s) links', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('https://osv.dev/x')).toBe('https://osv.dev/x');
  });
});

describe('chain', () => {
  it('renders locations as names and falls back to raw locations', () => {
    const r = load('demo');
    const idx = packageIndex(r);
    expect(readableChain(['.', 'node_modules/@demo/scoped'], idx)).toBe('your project → @demo/scoped@1.0.0');
    expect(readableChain(['.', 'node_modules/missing'], idx)).toBe('your project → node_modules/missing');
    expect(readableChain(null, idx)).toBe('');
  });
  it('collects fixed versions', () => {
    const parser = load('demo').findings!.find((f) => f.advisory.id === 'DEMO-PARSER-1')!;
    expect(fixedVersions(parser)).toEqual(['1.0.1']);
  });
});

describe('groupWarnings', () => {
  it('groups by stage and code, keeping unknown codes', () => {
    const g = groupWarnings([
      { stage: 'vulnerabilities', code: 'OSV_LOOKUP', message: 'a' },
      { stage: 'vulnerabilities', code: 'OSV_LOOKUP', message: 'b' },
      { stage: 'source', code: 'NEW_CODE', message: 'c' },
    ]);
    expect(g).toHaveLength(2);
    expect(g[0].messages).toEqual(['a', 'b']);
    expect(g[0].explanation).toBeTruthy();
    expect(g[1].explanation).toBeUndefined();
    expect(groupWarnings(null)).toEqual([]);
  });
});

describe('compareReports', () => {
  const demo = load('demo');
  const later = (r: Report, findings: Report['findings']): Report => ({ ...r, scanned_at: '2999-01-01T00:00:00Z', findings });

  it('classifies new, remaining and resolved after a complete scan', () => {
    const [first, ...rest] = demo.findings!;
    const extra = { ...first, advisory: { ...first.advisory, id: 'DEMO-NEW' } };
    const c = compareReports(demo, later(demo, [...rest, extra]));
    expect(c.resolved.map((f) => f.advisory.id)).toEqual([first.advisory.id]);
    expect(c.remaining).toHaveLength(rest.length);
    expect(c.added.map((f) => f.advisory.id)).toEqual(['DEMO-NEW']);
    expect(c.unconfirmed).toEqual([]);
    expect(c.notes).toEqual([]);
  });
  it('never calls a finding resolved when the newer lookup failed', () => {
    const c = compareReports(demo, later(load('outage'), load('outage').findings));
    expect(c.resolved).toEqual([]);
    expect(c.unconfirmed).toHaveLength(5);
    expect(c.notes.join()).toMatch(/cannot be confirmed/);
  });
  it('notes different targets and reversed order', () => {
    const c = compareReports({ ...demo, scanned_at: '2999-01-01T00:00:00Z' }, { ...demo, target: 'other' });
    expect(c.notes).toHaveLength(2);
  });
});

describe('sample report', () => {
  it('loads the bundled sample through parseReport', () => {
    const r = sampleReport();
    expect(r.status).toBe('complete');
    expect(r.findings?.length).toBe(5);
  });
  it('detects the sample query', () => {
    expect(wantsSample('?sample')).toBe(true);
    expect(wantsSample('?sample=1')).toBe(true);
    expect(wantsSample('')).toBe(false);
    expect(wantsSample('?other=1')).toBe(false);
  });
});

describe('dependency tree', () => {
  it('expands each install once, keeps nested installs separate and marks paths to findings', () => {
    const t = buildTree(load('demo'));
    const kids = t.children.map((c) => c.id);
    expect(kids).toContain('node_modules/demo-parser');
    const parent = t.children.find((c) => c.id === 'node_modules/demo-parent')!;
    expect(parent.leadsToFinding).toBe(true);
    expect(parent.findings).toHaveLength(0);
    const nested = parent.children.find((c) => c.id === 'node_modules/demo-parent/node_modules/demo-parser')!;
    expect(nested.findings.map((f) => f.advisory.id)).toEqual(['DEMO-PARSER-2']);
    // demo-shared has three parents and no dependencies of its own, so nothing is "shown above".
    const shared = (n: TreeNode): TreeNode[] => [...(n.id === 'node_modules/demo-shared' ? [n] : []), ...n.children.flatMap(shared)];
    expect(shared(t).map((n) => n.repeat)).toEqual([false, false, false]);
    expect(t.children.find((c) => c.id === 'node_modules/demo-types')!.leadsToFinding).toBe(false);
  });
  it('survives cycles, missing dependencies and reports without edges', () => {
    const r = load('demo');
    r.analysis.edges = [
      { from: '.', to: 'node_modules/demo-parent', name: 'demo-parent', type: 'prod', valid: true },
      { from: 'node_modules/demo-parent', to: '.', name: 'root', type: 'prod', valid: true },
      { from: 'node_modules/demo-parent', to: '', name: 'gone', type: 'prod', valid: false, error: 'MISSING' },
    ];
    const t = buildTree(r);
    expect(t.children[0].children.map((c) => [c.id, c.repeat])).toEqual([['.', true], ['', false]]);
    r.analysis.edges = undefined;
    expect(buildTree(r).children).toEqual([]);
  });
});

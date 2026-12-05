import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import App from './App';
import { Compare } from './components/Compare';
import { Findings } from './components/Findings';
import { StatusBanner } from './components/StatusBanner';
import { Warnings } from './components/Warnings';
import type { Report } from './types';

const load = (name: string): Report => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));

it('renders a complete report with manual review group and readable chains', () => {
  const r = load('demo');
  const html = renderToStaticMarkup(<><StatusBanner report={r} /><Findings report={r} /></>);
  expect(html).toContain('Manual review (1)');
  expect(html).toContain('your project → @demo/scoped@1.0.0');
  expect(html).not.toContain('Results are incomplete');
});

it('renders the incomplete banner and grouped OSV warnings for an outage', () => {
  const r = load('outage');
  const html = renderToStaticMarkup(<><StatusBanner report={r} /><Warnings errors={r.errors} warnings={r.analysis.warnings} /></>);
  expect(html).toContain('Results are incomplete');
  expect(html).toMatch(/OSV_LOOKUP<\/strong> <span class="muted">\(vulnerabilities\) × 7/);
});

it('shows cannot-confirm, never resolved, when comparing against an outage', () => {
  const html = renderToStaticMarkup(<Compare older={load('demo')} newer={load('outage')} />);
  expect(html).toContain('Cannot confirm resolved (5)');
  expect(html).toContain('Resolved: 0');
});

it('opens the labelled sample from ?sample', () => {
  const html = renderToStaticMarkup(<App search="?sample" />);
  expect(html).toContain('Sample report with fictional packages');
  expect(html).toContain('Manual review (1)');
});

it('shows the sample button and no report by default', () => {
  const html = renderToStaticMarkup(<App search="" />);
  expect(html).toContain('Load sample report');
  expect(html).not.toContain('Sample report with fictional packages');
});

it('renders the dependency tree with findings on their branches', () => {
  const html = renderToStaticMarkup(<App search="?sample" />);
  expect(html).toContain('Dependency tree');
  expect(html).toMatch(/demo-parser@2\.0\.0<\/span><span> <span class="badge prio-high">DEMO-PARSER-2/);
  expect(html).toContain('<span class="tree-name muted">demo-types@1.0.0</span>');
});

import { Fragment, useMemo, useState } from 'react';
import { packageIndex, readableChain } from '../chain';
import type { Finding, Package, Report } from '../types';
import { contextLabel, FindingDetail } from './FindingDetail';

const SEVERITY_RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, none: 4, unknown: 5 };
const key = (f: Finding) => `${f.package.location}|${f.advisory.id}`;

type Sort = 'report' | 'severity' | 'name';

function Table({ findings, index }: { findings: Finding[]; index: Map<string, Package> }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <table>
      <thead>
        <tr><th>Priority</th><th>Package</th><th>Advisory</th><th>Severity</th><th>Introduced through</th><th>Imports</th></tr>
      </thead>
      <tbody>
        {findings.map((f) => {
          const k = key(f);
          return (
            <Fragment key={k}>
              <tr>
                <td><span className={`badge prio-${f.priority}`}>{f.priority}</span></td>
                <td>
                  <button className="link" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>
                    {f.package.name}@{f.package.version}
                  </button>
                  <div className="muted">{f.package.direct ? 'direct' : 'transitive'} · {contextLabel(f.package)}</div>
                </td>
                <td>{f.advisory.id}</td>
                <td>{f.advisory.severity}</td>
                <td>{readableChain(f.package.dependency_path, index)}</td>
                <td>{f.import_state}</td>
              </tr>
              {open === k && <tr><td colSpan={6}><FindingDetail finding={f} index={index} /></td></tr>}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}

export function FindingList({ title, note, findings, index }: { title: string; note?: string; findings: Finding[]; index: Map<string, Package> }) {
  if (!findings.length) return null;
  return (
    <>
      <h3>{title} ({findings.length})</h3>
      {note && <p className="muted">{note}</p>}
      <Table findings={findings} index={index} />
    </>
  );
}

export function Findings({ report }: { report: Report }) {
  const index = useMemo(() => packageIndex(report), [report]);
  const [priority, setPriority] = useState('all');
  const [context, setContext] = useState('all');
  const [relation, setRelation] = useState('all');
  const [imports, setImports] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('report');

  const all = report.findings ?? [];
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = all.filter((f) => {
      const c = f.package.context;
      return (priority === 'all' || f.priority === priority) &&
        (context === 'all' || (context === 'unknown' ? c.unknown : c[context as 'production' | 'development'])) &&
        (relation === 'all' || (relation === 'direct') === f.package.direct) &&
        (imports === 'all' || f.import_state === imports) &&
        (!q || f.package.name.toLowerCase().includes(q) || f.advisory.id.toLowerCase().includes(q) ||
          (f.advisory.aliases ?? []).some((a) => a.toLowerCase().includes(q)));
    });
    // Report order is Go's risk.Sort review order; only re-sort on request.
    if (sort === 'severity') return [...list].sort((a, b) => (SEVERITY_RANK[a.advisory.severity] ?? 9) - (SEVERITY_RANK[b.advisory.severity] ?? 9));
    if (sort === 'name') return [...list].sort((a, b) => a.package.name.localeCompare(b.package.name));
    return list;
  }, [all, priority, context, relation, imports, query, sort]);

  if (!all.length) return null;
  const select = (label: string, value: string, set: (v: string) => void, options: [string, string][]) => (
    <label>{label}{' '}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );

  return (
    <section aria-labelledby="findings-heading">
      <h2 id="findings-heading">Findings</h2>
      <div className="filters" role="search">
        {select('Priority', priority, setPriority, [['all', 'All'], ['high', 'high'], ['review', 'review'], ['manual_review', 'manual_review']])}
        {select('Context', context, setContext, [['all', 'All'], ['production', 'production'], ['development', 'development'], ['unknown', 'unknown']])}
        {select('Relation', relation, setRelation, [['all', 'All'], ['direct', 'direct'], ['transitive', 'transitive']])}
        {select('Imports', imports, setImports, [['all', 'All'], ['detected', 'detected'], ['not_detected_in_scanned_files', 'not detected'], ['unknown', 'unknown']])}
        {select('Sort', sort, (v) => setSort(v as Sort), [['report', 'Review order'], ['severity', 'Severity'], ['name', 'Package name']])}
        <label>Search <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="package or advisory" /></label>
      </div>
      <p className="muted" aria-live="polite">Showing {shown.length} of {all.length}</p>
      <FindingList title="Manual review" note="Severity or dependency context is unknown — this is uncertainty requiring investigation, not a low-risk conclusion."
        findings={shown.filter((f) => f.priority === 'manual_review')} index={index} />
      <FindingList title="Review queue" findings={shown.filter((f) => f.priority !== 'manual_review')} index={index} />
    </section>
  );
}

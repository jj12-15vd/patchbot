import type { Report } from '../types';

const COVERAGE_LABELS: [keyof Report['analysis']['coverage'], string][] = [
  ['packages', 'Packages'], ['queried_versions', 'Versions queried'], ['failed_queries', 'Failed lookups'],
  ['unqueryable', 'Not queryable'], ['extraneous', 'Extraneous'], ['scanned_files', 'Files scanned'],
  ['skipped_files', 'Files skipped'], ['withdrawn_advisories', 'Withdrawn advisories'],
];

export function StatusBanner({ report }: { report: Report }) {
  const count = report.findings?.length ?? 0;
  const incomplete = report.status !== 'complete';
  return (
    <section aria-labelledby="status-heading">
      <h2 id="status-heading">Scan status: <span className={`badge status-${report.status}`}>{report.status}</span></h2>
      {incomplete ? (
        <p className="banner banner-warn" role="alert">
          Results are incomplete — missing findings are not evidence of safety. See the warnings below.
        </p>
      ) : count === 0 ? (
        <p className="banner">No known vulnerabilities found in the queried dependencies.</p>
      ) : null}
      <p className="meta">
        {report.target} · scanned {new Date(report.scanned_at).toLocaleString()} · rules {report.rules_version} · {report.analysis.inventory_mode} · {count} finding{count === 1 ? '' : 's'}
      </p>
      <dl className="stages">
        {Object.entries(report.analysis.stages ?? {}).map(([name, s]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd><span className={`badge status-${s.status}`}>{s.status}</span>{s.message ? ` ${s.message}` : ''}</dd>
          </div>
        ))}
      </dl>
      <dl className="coverage">
        {COVERAGE_LABELS.map(([k, label]) => (
          <div key={k}><dt>{label}</dt><dd>{report.analysis.coverage?.[k] ?? '—'}</dd></div>
        ))}
      </dl>
    </section>
  );
}

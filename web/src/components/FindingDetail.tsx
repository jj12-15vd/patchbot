import { fixedVersions, readableChain } from '../chain';
import { safeUrl } from '../load';
import type { Finding, Package } from '../types';

function List({ items }: { items: string[] | null }) {
  return items?.length ? <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul> : <p className="muted">None</p>;
}

export function contextLabel(p: Package): string {
  const c = p.context;
  if (c.unknown) return 'unknown';
  const parts = [c.production && 'production', c.development && 'development', c.optional && 'optional', c.peer && 'peer'].filter(Boolean);
  return parts.join(' + ') || 'unknown';
}

export function FindingDetail({ finding: f, index }: { finding: Finding; index: Map<string, Package> }) {
  const fixed = fixedVersions(f);
  const a = f.advisory;
  return (
    <article className="detail" aria-label={`${f.package.name} ${a.id} details`}>
      <h3>{f.package.name}@{f.package.version} — {a.id}</h3>
      <p>{a.summary}</p>
      <dl>
        <dt>Priority</dt><dd><span className={`badge prio-${f.priority}`}>{f.priority}</span>{f.priority === 'manual_review' && ' — uncertainty requiring investigation'}</dd>
        <dt>Advisory severity</dt><dd>{a.severity}{a.severity_evidence?.length ? ` (${a.severity_evidence.map((e) => `${e.type} ${e.value} from ${e.source}`).join('; ')})` : ''}</dd>
        {a.aliases?.length ? <><dt>Aliases</dt><dd>{a.aliases.join(', ')}</dd></> : null}
        <dt>Introduced through</dt><dd>{readableChain(f.package.dependency_path, index)}</dd>
        <dt>Installed at</dt><dd><code>{f.package.location}</code> ({f.package.direct ? 'direct' : 'transitive'}, {contextLabel(f.package)})</dd>
        <dt>Fixed versions in advisory</dt><dd>{fixed.length ? fixed.join(', ') : 'None supplied — check the advisory manually.'}</dd>
        <dt>Import evidence</dt>
        <dd>
          {f.import_state}
          {f.imports?.length ? (
            <ul>{f.imports.map((im, i) => <li key={i}><code>{im.file}:{im.line}</code> {im.kind} <code>{im.specifier}</code>{im.type_only && ' (type-only)'}</li>)}</ul>
          ) : null}
        </dd>
        <dt>Affected-function reachability</dt><dd>{f.affected_function_reachability}</dd>
      </dl>
      <h4>Why this priority</h4>
      <List items={f.reasons} />
      <p className="muted">Rules: {(f.rule_ids ?? []).join(', ') || 'none'}</p>
      <h4>Limitations</h4>
      <List items={f.limitations} />
      {a.references?.length ? (
        <>
          <h4>References</h4>
          <ul>
            {a.references.map((r, i) => {
              const url = safeUrl(r.url);
              return <li key={i}>{r.type}: {url ? <a href={url} target="_blank" rel="noopener noreferrer">{url}</a> : <code>{r.url}</code>}</li>;
            })}
          </ul>
        </>
      ) : null}
    </article>
  );
}

import type { Warning } from '../types';
import { groupWarnings } from '../warnings';

function Groups({ title, items }: { title: string; items: Warning[] | null }) {
  const groups = groupWarnings(items);
  if (!groups.length) return null;
  return (
    <>
      <h3>{title}</h3>
      <ul className="warnings">
        {groups.map((g) => (
          <li key={`${g.stage}|${g.code}`}>
            <details>
              <summary>
                <strong>{g.code}</strong> <span className="muted">({g.stage}) × {g.messages.length}</span>
                <div>{g.explanation ?? g.messages[0]}</div>
              </summary>
              <ul className="raw">{g.messages.map((m, i) => <li key={i}><code>{m}</code></li>)}</ul>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Warnings({ errors, warnings }: { errors: Warning[] | null; warnings: Warning[] | null }) {
  if (!errors?.length && !warnings?.length) return null;
  return (
    <section aria-labelledby="warnings-heading">
      <h2 id="warnings-heading">Coverage problems</h2>
      <Groups title="Errors (stage failures)" items={errors} />
      <Groups title="Warnings" items={warnings} />
    </section>
  );
}

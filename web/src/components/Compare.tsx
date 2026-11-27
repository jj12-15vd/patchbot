import { useMemo } from 'react';
import { packageIndex } from '../chain';
import { compareReports } from '../compare';
import type { Report } from '../types';
import { FindingList } from './Findings';

export function Compare({ older, newer }: { older: Report; newer: Report }) {
  const c = useMemo(() => compareReports(older, newer), [older, newer]);
  const oldIndex = useMemo(() => packageIndex(older), [older]);
  const newIndex = useMemo(() => packageIndex(newer), [newer]);
  return (
    <section aria-labelledby="compare-heading">
      <h2 id="compare-heading">Comparison</h2>
      <p className="meta">
        {new Date(older.scanned_at).toLocaleString()} ({older.status}) → {new Date(newer.scanned_at).toLocaleString()} ({newer.status})
      </p>
      {c.notes.map((n) => <p key={n} className="banner banner-warn" role="alert">{n}</p>)}
      <ul className="summary">
        <li>New: {c.added.length}</li>
        <li>Remaining: {c.remaining.length}</li>
        <li>Resolved: {c.resolved.length}</li>
        <li>Cannot confirm resolved: {c.unconfirmed.length}</li>
      </ul>
      <FindingList title="New" findings={c.added} index={newIndex} />
      <FindingList title="Remaining" findings={c.remaining} index={newIndex} />
      <FindingList title="Cannot confirm resolved" note="Not in the newer report, but its vulnerability lookup was incomplete." findings={c.unconfirmed} index={oldIndex} />
      <FindingList title="Resolved" note="Not reported by the newer, complete lookup. This does not verify the upgrade is compatible." findings={c.resolved} index={oldIndex} />
    </section>
  );
}

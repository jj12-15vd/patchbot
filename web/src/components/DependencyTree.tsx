import { useMemo } from 'react';
import { buildTree, type TreeNode } from '../tree';
import type { Report } from '../types';

function Label({ node }: { node: TreeNode }) {
  const name = node.id === '.' ? 'your project' : node.pkg ? `${node.pkg.name}@${node.pkg.version}` : node.edge?.name ?? node.id;
  return (
    <>
      <span className={node.leadsToFinding ? 'tree-name' : 'tree-name muted'}>{name}</span>
      {node.edge && node.edge.type !== 'prod' && <span className="muted"> {node.edge.type}</span>}
      {!node.id && <span className="muted"> (missing{node.edge?.error ? `: ${node.edge.error}` : ''})</span>}
      {node.repeat && <span className="muted"> (dependencies shown above)</span>}
      {node.findings.map((f) => (
        <span key={f.advisory.id}> <span className={`badge prio-${f.priority}`}>{f.advisory.id}</span></span>
      ))}
    </>
  );
}

function Node({ node }: { node: TreeNode }) {
  if (!node.children.length) return <li><Label node={node} /></li>;
  return (
    <li>
      {/* Paths that lead to a finding start open; the rest start collapsed. */}
      <details open={node.leadsToFinding || node.id === '.'}>
        <summary><Label node={node} /> <span className="muted">({node.children.length})</span></summary>
        <ul className="tree">{node.children.map((c, i) => <Node key={`${c.id}|${c.edge?.name}|${i}`} node={c} />)}</ul>
      </details>
    </li>
  );
}

export function DependencyTree({ report }: { report: Report }) {
  const tree = useMemo(() => buildTree(report), [report]);
  if (!tree.children.length) return null;
  return (
    <section aria-labelledby="tree-heading">
      <h2 id="tree-heading">Dependency tree</h2>
      <p className="muted">Installed packages, from the scan&apos;s dependency edges. Branches leading to a finding start open. A package used in several places is expanded only the first time.</p>
      <ul className="tree tree-root"><Node node={tree} /></ul>
    </section>
  );
}

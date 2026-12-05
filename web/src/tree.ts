import type { Edge, Finding, Package, Report } from './types';

export interface TreeNode {
  id: string; // install location, '' when the dependency is missing
  edge?: Edge;
  pkg?: Package;
  findings: Finding[];
  children: TreeNode[];
  repeat: boolean; // already expanded earlier; children shown there (also breaks cycles)
  leadsToFinding: boolean;
}

// Builds the installed tree from analysis.edges. Each package expands once, in depth-first order.
export function buildTree(report: Report): TreeNode {
  const out = new Map<string, Edge[]>();
  for (const e of report.analysis.edges ?? []) out.set(e.from, [...(out.get(e.from) ?? []), e]);
  const pkgs = new Map((report.analysis.packages ?? []).map((p) => [p.id, p]));
  const byPkg = new Map<string, Finding[]>();
  for (const f of report.findings ?? []) byPkg.set(f.package.id, [...(byPkg.get(f.package.id) ?? []), f]);
  const seen = new Set<string>();

  const visit = (id: string, edge?: Edge): TreeNode => {
    const node: TreeNode = { id, edge, pkg: pkgs.get(id), findings: byPkg.get(id) ?? [], children: [], repeat: false, leadsToFinding: false };
    if (id && seen.has(id)) node.repeat = out.has(id);
    else if (id) {
      seen.add(id);
      node.children = (out.get(id) ?? []).map((e) => visit(e.to, e));
    }
    node.leadsToFinding = node.findings.length > 0 || node.children.some((c) => c.leadsToFinding);
    return node;
  };
  return visit('.');
}
